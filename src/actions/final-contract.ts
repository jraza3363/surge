"use server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/model/product/product";
import Detail from "@/model/details";
import { SubTask } from "@/model/subtasks";
import FinalContract from "@/model/task/final-contract";
import FinalProposal from "@/model/task/final-proposal";
import Opportunity from "@/model/task/oppurtunity";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import docuseal from "@docuseal/api";
import Lead from "@/model/task/lead";
import { CreateActivity } from "./activity";

docuseal.configure({
  key: process.env.DOCUSEAL_API_KEY,
  url: "https://api.docuseal.com",
});

export async function finalContractSentAction(projectId: string) {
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

    if (!user) {
      return { success: false, message: "User not found" };
    }
    console.log("projectId", projectId);
    // Gather project, mentor, client info
    const opportunity = await Opportunity.findOne({ projectId });
    const finalProposal = await FinalProposal.findOne({ projectId });
    const product = await Product.findOne({ productID: projectId });
    // Prefer canonical Details document (same as LOI flow)
    const projectDetailsDoc = await Detail.findOne({ productID: projectId });
    const contactDetails =
      projectDetailsDoc?.contactDetails || product?.contactDetails || {};
    const clientEmail =
      contactDetails?.contact?.contactEmail || product?.userEmail || "";
    const clientName =
      contactDetails?.contact?.name ||
      product?.userId?.firstName ||
      product?.userId?.name ||
      "";
    const projectAddress = contactDetails?.address || "";
    const companyName = contactDetails?.companyName || "";
    const contractPrice = finalProposal?.grossSystemCost || 200000;
    // Fetch mentor info from Lead
    const lead = await Lead.findOne({ projectId });
    const mentorEmail = lead?.mentor?.mentorId;
    const mentorName = lead?.mentor?.mentorName;

    // Log recipients for diagnostics
    console.log("[FinalContract] Recipients", {
      clientEmail,
      clientName,
      mentorEmail,
      mentorName,
      companyName,
      projectAddress,
    });
    if (!clientEmail) {
      console.warn(
        "[FinalContract] Missing clientEmail; DocuSeal client recipient will not receive email"
      );
    }
    if (!mentorEmail || !mentorName) {
      throw new Error(
        "Mentor email and name are required to send the final contract."
      );
    }
    // Send DocuSeal contract
    const docusealSubmission = await docuseal.createSubmission({
      template_id: 823731,
      send_email: true,
      order: "preserved",
      submitters: [
        {
          role: "Ali - Surge CEO",
          email: "ali@usesurge.com",
          completed: true,
          fields: [
            {
              name: "Effective Date",
              default_value: new Date().toISOString().split("T")[0],
              readonly: true,
            },
            {
              name: "Contract Price",
              default_value: `$${contractPrice.toLocaleString()}`,
              readonly: true,
            },
            { name: "Ali - Name", default_value: "Ali Turner", readonly: true },
            {
              name: "Ali - Title",
              default_value: "Owner & CEO",
              readonly: true,
            },
            {
              name: "Ali - Date Signed",
              default_value: new Date().toISOString().split("T")[0],
              readonly: true,
            },
          ],
        },
        {
          role: "Surge Master Strategist",
          email: mentorEmail,
          fields: [
            { name: "MS Full Name", default_value: mentorName, readonly: true },
            {
              name: "MS Title",
              default_value: "Master Strategist",
              readonly: true,
            },
          ],
        },
        {
          role: "Client",
          email: clientEmail,
          fields: [
            {
              name: "Client Address",
              default_value: projectAddress,
              readonly: true,
            },
            { name: "Client Name", default_value: companyName, readonly: true },
            {
              name: "Client State",
              default_value: contactDetails?.state || "",
              readonly: true,
            },
          ],
        },
      ],
    });
    console.log("[FinalContract] DocuSeal submission created", {
      id: (docusealSubmission as any)?.id,
    });
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "docuseal",
      productId: projectId,
      operation: "create",
      customMessage: `DocuSeal contract sent successfully`,
    });
    // Save to DB
    const getFinalContractRes = await FinalContract.create({
      projectId,
      createdBy: user!._id,
      createSendConsAgreement: { isSent: true, submittedDate: new Date() },
      status: "in_progress",
      // Optionally save docusealSubmission.id if needed
    });

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "final-contract",
      productId: projectId,
      operation: "create",
      customMessage: `Final contract created successfully`,
    });

    const getSubTask = await SubTask.findOne({
      subTaskId: "engineering-permitting",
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
          subTaskId: getFinalContractRes?._id,
        },
      },
      { upsert: true, new: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "project",
      productId: projectId,
      operation: "update",
      customMessage: `Status updated & final-contract ID added`,
    });

    const getNetSystemCost = await Opportunity.findOne({ projectId });
    console.log("getNetSystemCost", getNetSystemCost);
    // 10% of netSystemCost
    const netSystemCost = getNetSystemCost?.netSystemCost;
    const tenPercentPaid = netSystemCost * 0.1;

    // check the webhook here and update auto check(make it true) construction aggrement signed and 100%-paid

    return {
      success: true,
      message: "Final proposal submitted successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
