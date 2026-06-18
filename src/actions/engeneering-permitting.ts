"use server";
import { connectDB } from "@/lib/mongodb";
import EngineeringPermitting from "@/model/task/engineering-permitting";
import FinalContract from "@/model/task/final-contract";
import FinalProposal from "@/model/task/final-proposal";
import Opportunity from "@/model/task/oppurtunity";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import { uploadToS3 } from "./opportunity";
import { SubTask } from "@/model/subtasks";
import { Product } from "@/model/product/product";
import { EmailService } from "@/services/email.service";
import { stripe } from "@/lib/stripe";
import Detail from "@/model/details";
import { CreateActivity } from "./activity";

export async function UploadAndSendPermitPackageAction(
  projectId: string,
  uploadData: any[],
  data: {
    utilityCompanyEmail: string;
    ahjEmail: string;
    isSubmitted: boolean | null;
  }
) {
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

    const uploadCompleteData: {
      url?: string;
      size: number;
      type: string;
      name: string;
    }[] = [];

    for (const data of uploadData) {
      const { fileType, files } = data;
      for (const file of files) {
        // console.log("files", file.file);

        const fileUrl = await uploadToS3(file.file); // Upload file to S3

        uploadCompleteData.push({
          url: fileUrl,
          size: file.file.size,
          type: file.file.type,
          name: file.file.name,
        });
      }
    }

    console.log("projectId", projectId);

    if (uploadCompleteData.length > 0) {
      await EngineeringPermitting.create({
        projectId,
        createdBy: user!._id,
        permitPackages: {
          permitPackages: uploadCompleteData,
          utilityCompanyEmail: data.utilityCompanyEmail,
          ahjEmailAddress: data.ahjEmail,
          isSubmit: data.isSubmitted,
        },
      });
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "engeneering-permitting",
        productId: projectId,
        operation: "create",
        customMessage: `Engineering Permitting created successfully`,
      });
      // Send email with attachment to utility and AHJ if isSubmitted is true
      if (data.isSubmitted) {
        const recipients = [data.utilityCompanyEmail, data.ahjEmail].filter(
          Boolean
        );
        for (const recipient of recipients) {
          for (const file of uploadCompleteData) {
            await EmailService.sendPermitPackageWithAttachment({
              to: recipient,
              fileUrl: file.url!,
              fileName: file.name,
              fileType: file.type,
              projectId,
            });
            await CreateActivity(userEmail!, user?.firstName!, {
              messageType: "email-service",
              productId: projectId,
              operation: "send",
              customMessage: `EmailService created successfully`,
            });
          }
        }
      }
    }

    // const getNetSystemCost = await Opportunity.findOne({ projectId });
    // console.log("getNetSystemCost", getNetSystemCost);
    // 10% of netSystemCost

    // check the webhook here and update auto check(make it true) construction aggrement signed and 100%-paid

    return {
      success: true,
      message: "Permit package submitted successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function PermitApproved(projectId: string) {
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
    const getEngineeringPermettingRes =
      await EngineeringPermitting.findOneAndUpdate(
        { projectId },
        {
          $set: {
            permitApproved: true,
            status: "completed",
            permitApprovedAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "engeneering-permitting",
      productId: projectId,
      operation: "update",
      customMessage: `permit approved completed successfully`,
    });
    const getSubTask = await SubTask.findOne({
      subTaskId: "installation",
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
          subTaskId: getEngineeringPermettingRes?._id,
        },
      },
      { upsert: true, new: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "project",
      productId: projectId,
      operation: "update",
      customMessage: `Updated status and linked engineering-permitting ID`,
    });

    const opportunity = await Opportunity.findOne({ projectId });
    const netSystemCost = opportunity?.quickQuoteGenerated?.netSystemCost;
    console.log("[PermitApproved] netSystemCost:", netSystemCost);
    const fiftyPercentPaid = netSystemCost ? netSystemCost * 0.5 : undefined;

    // Fetch client email from details collection
    let clientEmail = undefined;
    let clientName = undefined;
    try {
      const detail = await Detail.findOne({ productID: projectId });
      clientEmail = detail?.contactDetails?.contact?.contactEmail;
      clientName = detail?.contactDetails?.contact?.name;
      if (!clientEmail) {
        clientEmail = detail?.userEmail || detail?.userId?.email;
      }
      if (!clientName) {
        clientName = detail?.userId?.firstName || detail?.userId?.name;
      }
      console.log(
        "[PermitApproved] Using clientEmail:",
        clientEmail,
        "clientName:",
        clientName
      );
      console.log(
        "[PermitApproved] Full detail object:",
        JSON.stringify(detail, null, 2)
      );
    } catch (err) {
      console.error("[PermitApproved] Error fetching details:", err);
    }

    if (clientEmail && netSystemCost) {
      const customer = await stripe.customers.create({
        email: clientEmail,
        name: clientName,
      });
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "stripe",
        productId: projectId,
        operation: "create",
        customMessage: `stripe customer created successfully`,
      });
      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 0,
        metadata: { projectId, type: "permit_50_percent" },
      });
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "stripe",
        productId: projectId,
        operation: "create",
        customMessage: `50% invoice created successfully`,
      });

      await stripe.invoiceItems.create({
        customer: customer.id,
        invoice: invoice.id,
        amount: Math.round(netSystemCost * 0.5 * 100), // Stripe expects cents
        currency: "usd",
        description: "50% Payment for Permit Approval",
      });

      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "stripe",
        productId: projectId,
        operation: "create",
        customMessage: `50% Payment for Permit Approval created`,
      });
      await stripe.invoices.finalizeInvoice(invoice.id);
      await stripe.invoices.sendInvoice(invoice.id);
      // Fetch the invoice again to get the payment link
      const finalizedInvoice = await stripe.invoices.retrieve(invoice.id);
      const paymentLink = finalizedInvoice.hosted_invoice_url;
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "stripe",
        productId: projectId,
        operation: "create",
        customMessage: `Stripe invoice finalized and sent successfully`,
      });
      console.log("[PermitApproved] Payment link:", paymentLink);
      return {
        success: true,
        message: "Permit approved successfully",
        paymentLink, // Return the Stripe payment link
      };
    } else {
      console.error(
        `[PermitApproved] Could not send 50% invoice: clientEmail or netSystemCost missing for projectId: ${projectId}`
      );
      return {
        success: false,
        message:
          "Could not send 50% invoice: clientEmail or netSystemCost missing",
      };
    }
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
