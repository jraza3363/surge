"use server";
import { connectDB } from "@/lib/mongodb";
import FinalProposal from "@/model/task/final-proposal";
import SiteAssessment from "@/model/task/site-assestment";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import { EmailService } from "@/services/email.service";
import Detail from "@/model/details";
import { CreateActivity } from "./activity";

export async function siteVisitScheduledAction(projectId: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({
      email: loginUser.emailAddresses[0]?.emailAddress!,
    });

    await SiteAssessment.create({
      projectId,
      createdBy: user!._id,
      sitevisitScheduled: true,
      sitevisitScheduledAt: new Date(),
    });

    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "site-assessment",
      productId: projectId,
      operation: "scheduled",
      customMessage: `Site visit scheduled successfully`,
    });

    return {
      success: true,
      message: "Site visit scheduled successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function siteVisitCompletedAction(
  projectId: string,
  additionalInfo: string
) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    await SiteAssessment.findOneAndUpdate(
      { projectId },
      {
        $set: {
          sitevisitCompleted: {
            completed: true,
            additionalInfo,
            submittedDate: new Date(),
          },
        },
      },
      { upsert: true, new: true }
    );

    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "site-assessment",
      productId: projectId,
      operation: "update",
      customMessage: `Site visit completed successfully`,
    });
    // Send adjustments needed email if additionalInfo is provided
    if (additionalInfo && additionalInfo.trim().length > 0) {
      // Fetch project/company name for email subject
      const detail = await Detail.findOne({ productID: projectId });
      const companyName = detail?.contactDetails?.companyName || "";
      const sellerName = detail?.contactDetails?.contact?.name || "";
      const clientName = detail?.contactDetails?.contact?.name || "";
      await EmailService.sendProposalAdjustmentsNeeded({
        teamEmail: "projects@usesurge.com",
        sellerName,
        clientName,
        projectName: companyName,
        adjustments: additionalInfo,
        projectId,
      });
      await CreateActivity(userEmail!, loginUser?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "send",
        customMessage: `Proposal adjustments needed email sent successfully`,
      });
    }

    return {
      success: true,
      message: "Site visit completed successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
