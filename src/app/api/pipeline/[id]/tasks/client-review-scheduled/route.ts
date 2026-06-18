import { NextResponse } from "next/server";
import QuickQuoted from "@/model/task/quickquoted";
import { connectDB } from "@/lib/mongodb";
import { EmailService } from "@/services/email.service";
import { CreateActivity } from "@/actions/activity";
import { currentUser } from "@clerk/nextjs/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const requestData = await request.json();
    const { scheduled, clientEmail, clientName, sellerName, projectName } = requestData;
    const { id: projectId } = await params;

    console.log("\n📝 Client Review Scheduling Request");
    console.log("----------------------------------------");
    console.log("🔑 Project ID:", projectId);
    console.log("⏰ Scheduled:", scheduled);
    console.log("📧 Client Email:", clientEmail);
    console.log("👤 Client Name:", clientName);
    console.log("👨‍💼 Seller Name:", sellerName);
    console.log("📋 Project Name:", projectName);
    console.log("----------------------------------------");

    // Validate required fields
    const missingFields = [];
    if (!clientEmail) missingFields.push("clientEmail");
    if (!clientName) missingFields.push("clientName");
    if (!sellerName) missingFields.push("sellerName");
    if (!projectName) missingFields.push("projectName");

    if (missingFields.length > 0) {
      console.log("\n❌ Missing Required Fields");
      console.log("----------------------------------------");
      missingFields.forEach(field => {
        console.log(`❌ ${field}: Missing`);
      });
      console.log("----------------------------------------");
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    const result = await QuickQuoted.updateOne(
      { projectId },
      { $set: { 'clientReviewScheduled.completed': scheduled, 'clientReviewScheduled.createdScheduledAt': new Date() } }
    );
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (userEmail) {
      await CreateActivity(userEmail, loginUser?.firstName!, {
        messageType: "quick-quoted",
        productId: projectId,
        operation: "scheduled",
        customMessage: `Client review scheduled confirmed`,
      });
    }

    if (result.matchedCount === 0) {
      console.log("\n❌ No matching quickquoted found");
      console.log("----------------------------------------");
      console.log("🔍 Project ID:", projectId);
      console.log("----------------------------------------");
      return NextResponse.json({ error: "No matching quickquoted found." }, { status: 404 });
    }

    // Send email if scheduled
    if (scheduled && clientEmail && clientName && sellerName && projectName) {
      console.log("\n📧 Sending Client Review Email");
      console.log("----------------------------------------");
      console.log("📧 To:", clientEmail);
      console.log("👤 Client:", clientName);
      console.log("👨‍💼 Seller:", sellerName);
      console.log("📋 Project:", projectName);
      console.log("----------------------------------------");

      await EmailService.sendClientReviewScheduling({
        clientEmail,
        clientName,
        sellerName,
        projectName,
        projectId
      });
    } else {
      console.log("\nℹ️ Email not sent - scheduling not enabled");
      console.log("----------------------------------------");
      console.log("⏰ Scheduled:", scheduled);
      console.log("----------------------------------------");
    }

    console.log("\n✅ Client review scheduled successfully");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("\n❌ Error updating client review scheduled:", error);
    return NextResponse.json(
      { error: "Failed to update client review scheduled" },
      { status: 500 }
    );
  }
}
