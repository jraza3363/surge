"use server";
import { connectDB } from "@/lib/mongodb";
import Detail from "@/model/details";
import Opportunity from "@/model/task/oppurtunity";
import QuickQuoted from "@/model/task/quick-quoated";
import User from "@/model/user";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import docuseal from "@docuseal/api";
import { processStatusAction } from "./helpers";
import { Product } from "@/model/product/product";
import { CreateActivity } from "../activity";

// Importing the 'format' function from 'date-fns'

export async function sellerReview(projectId: string) {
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

    console.log("projectId", projectId);

    const result = await QuickQuoted.findOneAndUpdate(
      { projectId },
      {
        $set: {
          "sellerReview.completed": true,
          "sellerReview.completedAt": new Date(),
          "sellerReview.mailSent": false,
          createdBy: user!._id,
        },
      },
      { upsert: true, new: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "quick-quoted",
      operation: "update",
      productId: projectId,
      customMessage: `Seller review completed successfully`,
    });
    return {
      success: true,
      message: "Seller review submitted successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function clientReviewScheduled(projectId: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    const findDetails = await Detail.findOne({ productID: projectId });

    console.log("findDetails", findDetails?.contactDetails, projectId);
    // Perform the update with explicit error catching
    const result = await QuickQuoted.findOneAndUpdate(
      { projectId },
      {
        $set: {
          clientReviewScheduled: {
            isCompleted: true,
            email: findDetails?.contactDetails?.contact?.contactEmail || "",
          },
        },
      },
      { new: true, upsert: true }
    );
    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "quick-quoted",
      operation: "update",
      productId: projectId,
      customMessage: `Client review scheduled successfully`,
    });
    console.log("Update result:", result);

    return {
      success: true,
      message: "Client review scheduled successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

docuseal.configure({
  key:
    process.env.DOCUSEAL_API_KEY ||
    "oGeuBgerXvzTuN1K4qDJH13gLDbimC4toFnsFC9dL2N",
  url: "https://api.docuseal.com",
});

export async function clientReviewCompleted({
  projectId,
  status,
  reasonText,
}: {
  projectId: string;
  status: string;
  reasonText?: string;
}) {
  try {
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    await connectDB();

    if (status === "lost_declined") {
      const checkUser = await User.findOne({
        email: loginUser.emailAddresses[0]?.emailAddress!,
      }).select("userType");
      if (checkUser?.userType !== "admin") {
        console.log("You are not authorized to perform this action");
        return {
          success: false,
          error: "You are not authorized to perform this action",
        };
      }
    }

    await processStatusAction(status, {
      projectId,
      reasonText,
    });

    revalidatePath(`/pipeline/${projectId}`);

    return { success: true };
  } catch (error) {
    console.error("Error processing client review completion:", error);
    return {
      success: false,
      error: "Failed to process client review completion",
    };
  }
}

export async function handleStripeWebhook(event: any) {
  if (event.type === "invoice.paid") {
    try {
      await connectDB();

      const loginUser = await currentUser();
      const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
      if (!userEmail) {
        return { success: false, message: "User not found" };
      }

      // Find the opportunity with this invoice ID
      const opportunity = await Opportunity.findOne({
        stripeDepositInvoiceId: event.data.object.id,
      });

      if (opportunity) {
        // Update the deposit invoice paid date
        opportunity.depositInvoicePaidDate = new Date();
        await opportunity.save();

        await CreateActivity(userEmail!, loginUser?.firstName!, {
          messageType: "opportunity",
          operation: "update",
          productId: opportunity.projectId,
          customMessage: `deposit invoice paid date updated in Opportunity`,
        });
        // Revalidate the path to update UI
        revalidatePath(`/projects/${opportunity.projectId}`);
      }
    } catch (error) {
      console.error("Error processing Stripe webhook:", error);
    }
  }
}

// Webhook handler for DocuSeal
export async function handleDocuSealWebhook(event: any) {
  if (event.type === "submission.completed") {
    try {
      await connectDB();
      const loginUser = await currentUser();
      const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
      if (!userEmail) {
        return { success: false, message: "User not found" };
      }
      // Find the opportunity with this submission ID
      const opportunity = await Opportunity.findOne({
        docusealLOISubmission: event.data.submission.id,
      });

      if (opportunity) {
        // Update the DocuSeal LOI signed date
        opportunity.docusealLOISignedDate = new Date();
        await opportunity.save();

        await CreateActivity(userEmail!, loginUser?.firstName!, {
          messageType: "opportunity",
          operation: "update",
          productId: opportunity.projectId,
          customMessage: `DocuSeal LOI signed date updated in Opportunity`,
        });
        // Revalidate the path to update UI
        revalidatePath(`/projects/${opportunity.projectId}`);
      }
    } catch (error) {
      console.error("Error processing DocuSeal webhook:", error);
    }
  }
}

export const getOpportunityDetails = async (projectId: string) => {
  try {
    await connectDB();
    const opportunity = await Opportunity.findOne({ projectId });
    if (!opportunity) {
      console.log(`No opportunity found with projectId: ${projectId}`);
      return null;
    }

    // Convert MongoDB document to a plain JavaScript object
    // Use JSON.parse(JSON.stringify()) to ensure all nested objects are also converted to plain objects
    return JSON.parse(JSON.stringify(opportunity));
  } catch (error) {
    console.error("Error fetching opportunity details:", error);
    throw error;
  }
};
