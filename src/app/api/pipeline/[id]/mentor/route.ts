import { NextResponse } from "next/server";
import { EmailService } from "@/services/email.service";
import { pipelineService } from "@/services/pipeline.service";
import { Product } from "@/model/product/product";
import Lead from "@/model/task/lead";
import Detail from "@/model/details";
import { CreateActivity } from "@/actions/activity";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { mentorId, mentorEmail, mentorName, sellerEmail, sellerName } =
      await request.json();
    const toEmailString = (val: any): string => {
      if (!val) return "";
      if (typeof val === "string") return val;
      if (typeof val === "object" && typeof val.emailAddress === "string")
        return val.emailAddress;
      return String(val);
    };
    const sellerEmailStr = toEmailString(sellerEmail);
    const mentorEmailStr = toEmailString(mentorEmail);
    const { id } = await params;

    // Ensure Product exists for this projectId
    let product = await Product.findOne({ productID: id });
    if (!product) {
      product = await Product.create({
        productID: id,
        userEmail: sellerEmailStr,
      });
    }

    // Ensure Lead exists for this projectId
    let lead = await Lead.findOne({ projectId: id });
    if (!lead) {
      await Lead.create({
        projectId: id,
        title: "Lead",
        taskId: "lead",
        status: "in_progress",
        mentor: {
          type: "mentor",
          mentorId,
          mentorName,
          dateSelected: new Date(),
          completed: true,
        },
      });
    }

    // Update project with mentor
    const project = await pipelineService.assignMentor(id, mentorId);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Fetch project details for email
    const details = await Detail.findOne({ productID: id });
    const projectName = details?.contactDetails?.companyName || "New Project";
    const state = details?.organizationDetails?.state || "N/A";
    const annualUsage = details?.productDetails?.annualUsage || 0;
    const industry = details?.organizationDetails?.industry || "Commercial";

    // Send mentor invitation email
    await EmailService.sendMentorInvitation({
      mentorEmail: mentorEmailStr,
      mentorName,
      sellerName,
      projectName,
      state,
      annualUsage,
      industry,
      projectId: id,
    });

    // Log activities for task progression and email send
    try {
      const actorEmail = sellerEmailStr || mentorEmailStr || "system@surge";
      const actorName = actorEmail.split("@")[0];
      if (actorEmail) {
        await CreateActivity(actorEmail, actorName, {
          messageType: "lead",
          operation: "update",
          productId: id,
          customMessage: "Mentor selected",
        });
        await CreateActivity(actorEmail, actorName, {
          messageType: "email-service",
          operation: "send",
          productId: id,
          customMessage: "Mentor invitation email sent",
        });
      }
    } catch (e) {
      // Non-blocking: activity log failure should not break mentor assignment
      console.error("Failed to create activity for mentor selection", e);
    }

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error("Error assigning mentor:", error);
    return NextResponse.json(
      { error: "Failed to assign mentor" },
      { status: 500 }
    );
  }
}
