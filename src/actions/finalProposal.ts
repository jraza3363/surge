"use server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/model/product/product";
import { SubTask } from "@/model/subtasks";
import FinalProposal from "@/model/task/final-proposal";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import { CreateActivity } from "./activity";

export async function finalProposalSentAction(
  projectId: string,
  completed: boolean,
  proposalText: string
) {
  try {
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    await connectDB();
    const user = await User.findOne({
      email: loginUser.emailAddresses[0]?.emailAddress!,
    });

    // Upsert instead of create to avoid duplicate key error on projectId
    const getFinalProposalRes = await FinalProposal.findOneAndUpdate(
      { projectId },
      {
        $set: {
          projectId,
          createdBy: user!._id,
          finalProposal: { completed, proposalText, submittedDate: new Date() },
          status: completed ? "in_progress" : "pending",
          // initialize defaults if missing
          finalproposalLoi: false,
          depositPaid: false,
        },
      },
      { upsert: true, new: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "final-proposal",
      productId: projectId,
      operation: "create",
      customMessage: `Final proposal created successfully`,
    });
    const getSubTask = await SubTask.findOne({
      subTaskId: "allocating-partners",
    });

    await Product.findOneAndUpdate(
      {
        productID: projectId,
      },
      {
        $set: {
          statusData: {
            statusType: getSubTask?.subTaskId,
            statusId: getSubTask?._id,
          },
        },
        $addToSet: {
          subTaskId: getFinalProposalRes?._id,
        },
      },
      { upsert: true, new: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "project",
      productId: projectId,
      operation: "update",
      customMessage: `Status updated & final-proposal ID added`,
    });

    // check the webhook here and update auto check(make it true) final-proposalloi and deposit-paid and then make the status completed

    return {
      success: true,
      message: "Final proposal submitted successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
