import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import AllocatingPartners from "@/model/task/allocating-partner";
import { currentUser } from "@clerk/nextjs/server";
import { CreateActivity } from "@/actions/activity";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const params = await context.params;
    const projectId = params.id;

    const result = await AllocatingPartners.findOneAndUpdate(
      { projectId },
      { $set: { buildPartnerSigned: true, status: "in_progress",buildPartnerSignedAt:new Date() } },
      { upsert: true, new: true }
    );
    // Log activity similar to other allocating partner actions
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (userEmail) {
      await CreateActivity(userEmail, loginUser?.firstName!, {
        messageType: "allocating-partner",
        productId: projectId,
        operation: "update",
        customMessage: `Build partner signed confirmed`,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating build partner signed:", error);
    return NextResponse.json(
      { error: "Failed to update build partner signed" },
      { status: 500 }
    );
  }
}
