"use server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import Detail from "@/model/details";
import Opportunity from "@/model/task/oppurtunity";
import QuickQuoted from "@/model/task/quick-quoated";
import { stripe } from "@/lib/stripe";
import { format } from "date-fns";
import { revalidatePath } from "next/cache";
import docuseal from "@docuseal/api";
import { Product } from "@/model/product/product";
import FinalProposalStatus from "@/model/task/proposal";
import FinalProposalDoc from "@/model/task/final-proposal";
import { SubTask } from "@/model/subtasks";
import { EmailService } from "@/services/email.service";
import Lead from "@/model/task/lead";
// Helper function to send DocuSeal document
async function sendDocuSeal(templateId: number, recipients: any[]) {
  try {
    const submission = await docuseal.createSubmission({
      template_id: templateId,
      send_email: true,
      order: "preserved",
      submitters: recipients,
    });

    return { success: true, submission };
  } catch (error) {
    console.error("Error sending DocuSeal:", error);
    return { success: false, error };
  }
}

// Helper function to create and send Stripe invoice
/**
 * Creates a Stripe invoice and sends it to the customer.
 * @param clientEmail Customer email to send the invoice to
 * @param clientName Customer name to display on the invoice
 * @param depositAmount The amount of the deposit in dollars
 * @param projectId The project ID associated with the invoice
 * @returns An object with a success boolean and either the invoice object or an error message
 */

async function createAndSendStripeInvoice(
  clientEmail: string,
  clientName: string,
  depositAmount: number,
  projectId: string
) {
  try {
    const customer = await stripe.customers.create({
      email: clientEmail,
      name: clientName,
    });

    console.log("customer", customer);

    const invoice = await stripe.invoices.create({
      customer: customer.id,
      collection_method: "send_invoice",
      days_until_due: 30,
      metadata: { projectId }
    });

    console.log("invoice", invoice);

    await stripe.invoiceItems.create({
      customer: customer.id,
      invoice: invoice.id,
      amount: depositAmount * 100, // Multiply by 100 because Stripe API is in cents
      currency: "usd",
      description: "Deposit for Surge Solar Install",
    });

    await stripe.invoices.finalizeInvoice(invoice.id);
    await stripe.invoices.sendInvoice(invoice.id);
    // Fetch the invoice again after finalizing and sending
    const finalizedInvoice = await stripe.invoices.retrieve(invoice.id);
    console.log("Finalized Invoice:", finalizedInvoice);

    return { success: true, invoice };
  } catch (error) {
    console.error("Error creating Stripe invoice:", error);
    return { success: false, error };
  }
}
export async function processStatusAction(
  status: string,
  {
    projectId,
    reasonText,
  }: {
    projectId: string;
    reasonText?: string;
  }
) {
  // Status handler map
  const statusHandlers: Record<string, () => Promise<void>> = {
    adjustments_needed: async () => {
      // Mark adjustments needed flag
      await QuickQuoted.findOneAndUpdate(
        { projectId },
        {
          $set: {
            clientReviewCompleted: {
              adjustmentsNeeded: true,
              completed: true,
              status: status,
            },
            completedDate: new Date(),
          },
        },
        { new: true, upsert: true }
      );
      const details = await Detail.findOne({ productID: projectId });
      const sellerName = details?.contactDetails?.contact?.name || "Seller";
      const clientName = details?.contactDetails?.contact?.name || "Client";
      const projectName = details?.contactDetails?.companyName || "Project";
      console.log('[processStatusAction] Preparing to send adjustments-needed email for project', projectId);
      await EmailService.sendProposalAdjustmentsNeeded({
        teamEmail: "projects@usesurge.com",
        sellerName,
        clientName,
        projectName,
        adjustments: reasonText || "",
        projectId
      });
      console.log('[processStatusAction] Adjustments-needed email sent for project', projectId);
    },

    closed_loi: async () => {
      // Mark as completed
      const projectDetails = await Detail.findOne({ productID: projectId });
      const opportunity = await Opportunity.findOne({ projectId });
      const quickQuote = opportunity?.quickQuoteGenerated;
      const details = await Detail.findOne({ productID: projectId });
      // Fetch mentor info (assuming mentor is stored in opportunity or another model)
      const lead = await Lead.findOne({ projectId });
      const mentorEmail = lead?.mentor?.mentorId;
      const mentorName = lead?.mentor?.mentorName;
      const clientEmail = details?.contactDetails?.contact?.contactEmail;
      const clientName = details?.contactDetails?.contact?.name;
      // Send Docuseal LOI
      const docusealSubmission = await docuseal.createSubmission({
        template_id: 794188,
        send_email: true,
        order: "preserved",
        submitters: [
          {
            role: "Ali - Surge CEO",
            email: "ali@usesurge.com",
            name: "Ali Turner",
            completed: true,
            fields: [
              {
                name: "Send Date",
                default_value: new Date().toISOString().split("T")[0],
                readonly: true
              },
              {
                name: "System Size",
                default_value: quickQuote?.systemSize,
                readonly: true
              },
              {
                name: "Ali Full Name",
                default_value: "Ali Turner",
                readonly: true
              },
              {
                name: "Ali Title",
                default_value: "Owner & CEO",
                readonly: true
              },
              {
                name: "Ali Sign Date",
                default_value: new Date().toISOString().split("T")[0],
                readonly: true
              }
            ]
          },
          {
            role: "Surge Master Strategist",
            email: mentorEmail,
            name: mentorName,
            fields: [
              {
                name: "MS Full Name",
                default_value: mentorName,
                readonly: true
              },
              {
                name: "MS Title",
                default_value: "Master Strategist",
                readonly: true
              }
            ]
          },
          {
            role: "Client",
            email: clientEmail,
            name: clientName,
            fields: [
              {
                name: "Property Address",
                default_value: details?.organizationDetails?.address,
                readonly: true
              },
              {
                name: "Client Company Name",
                default_value: details?.contactDetails?.companyName,
                readonly: true
              }
            ]
          }
        ]
      });
      // Log recipients for Docuseal LOI
      console.log('[Docuseal LOI] Sent to:', {
        ceo: "ali@usesurge.com",
        mentor: mentorEmail,
        client: clientEmail
      });
      // Log full Docuseal API response
      console.log('[Docuseal LOI] Docuseal API response:', docusealSubmission);
      // Save docusealSubmission.id to the DB
      await Opportunity.findOneAndUpdate(
        { projectId },
        { $set: { "docusealLOISubmission.submissionId": docusealSubmission.id } }
      );
      // Fetch opportunity and quick quote financials
      const mergedQuickQuote = {
        ...quickQuote,
        contactDetails: details?.contactDetails,
        userEmail: details?.userEmail,
        userId: details?.userId,
      };
      // Log mergedQuickQuote before Stripe
      console.log('mergedQuickQuote before Stripe:', mergedQuickQuote);
      // Fallback for depositAmount
      if (typeof mergedQuickQuote.depositAmount !== 'number') {
        mergedQuickQuote.depositAmount = quickQuote?.depositAmount || 0;
        console.warn('Fallback: depositAmount set to', mergedQuickQuote.depositAmount);
      }
      await processStripeInvoice(mergedQuickQuote, opportunity);

      const getQuickQuoteRes = await QuickQuoted.findOneAndUpdate(
        { projectId },
        {
          $set: {
            clientReviewCompleted: { status: status, completed: true },
            status: "completed",
          },
        },
        { new: true, upsert: true }
      );

      const getSubTask = await SubTask.findOne({
        subTaskId: "final-proposal",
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
            subTaskId: getQuickQuoteRes?._id,
          },
        },
        { upsert: true, new: true }
      );
    },

    needs_time: async () => {
     const getNeedTimeRes = await QuickQuoted.findOneAndUpdate(
        { projectId },
        {
          $set: {
            clientReviewCompleted: { status: status, completed: true },
            status: "completed",
          },
        },
        { new: true, upsert: true }
      );
      const getSubTask = await SubTask.findOne({
        subTaskId: "final-proposal",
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
            subTaskId: getNeedTimeRes?._id,
          },
        },
        { upsert: true, new: true }
      );
    },

    not_ready: async () => {
     const getNotReadyRes = await QuickQuoted.findOneAndUpdate(
        { projectId },
        {
          $set: {
            clientReviewCompleted: { status: status, completed: true },
            status: "completed",
          },
        },
        { new: true, upsert: true }
      );
      const getSubTask = await SubTask.findOne({
        subTaskId: "final-proposal",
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
            subTaskId: getNotReadyRes?._id,
          },
        },
        { upsert: true, new: true }
      );
    },

    no_show: async () => {
     const getNoShowRes = await QuickQuoted.findOneAndUpdate(
        { projectId },
        {
          $set: {
            clientReviewCompleted: { status: status, completed: true },
            status: "completed",
          },
        },
        { new: true, upsert: true }
      );
      const getSubTask = await SubTask.findOne({
        subTaskId: "final-proposal",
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
            subTaskId: getNoShowRes?._id,
          },
        },
        { upsert: true, new: true }
      );
    },

    lost_declined: async () => {
     const getLostDeclinedRes = await QuickQuoted.findOneAndUpdate(
        { projectId },
        {
          $set: {
            clientReviewCompleted: {
              status: status,
              completed: true,
              reasonText: reasonText,
            },
            status: "completed",
          },
        },
        { new: true, upsert: true }
      );

      await Product.findOneAndUpdate(
        {
          productID: projectId,
        },
        {
          $set: {
            statusData: {
              statusType: "lost",
              statusId: "68122781eb6f2570d36f9242",
            },
          },
          $addToSet: {
            subTaskId: getLostDeclinedRes?._id,
          },
        },
        { upsert: true, new: true }
      );
    },

    abandoned: async () => {
     const getAbandonedRes = await QuickQuoted.findOneAndUpdate(
        { projectId },
        {
          $set: {
            clientReviewCompleted: {
              status: status,
              completed: true,
              reasonText: reasonText,
            },
            status: "completed",
          },
        },
        { new: true, upsert: true }
      );

      await Product.findOneAndUpdate(
        {
          productID: projectId,
        },
        {
          $set: {
            statusData: {
              statusType: "abandoned",
              statusId: "6812282beb6f2570d36f9243",
            },
          },
          $addToSet: {
            subTaskId: getAbandonedRes?._id,
          },
        },
        { upsert: true, new: true }
      );


    },
  };

  // Execute the appropriate handler
  if (statusHandlers[status]) {
    await statusHandlers[status]();
  } else {
    console.warn(`No handler defined for status: ${status}`);
  }
}

/**
 * Helper function to create DocuSeal CEO role
 */
function createDocuSealCEORole(currentDate: string, projectDetails: any) {
  return {
    role: "Ali - Surge CEO",
    email: "ali@usesurge.com",
    complete: true,
    fields: [
      { name: "Send Date", default_value: currentDate, readonly: true },
      { name: "System Size", default_value: projectDetails?.systemSize ? `${projectDetails.systemSize} kW` : "", readonly: true },
      { name: "Ali Full Name", default_value: "Ali Turner", readonly: true },
      { name: "Ali Title", default_value: "Owner & CEO", readonly: true },
      { name: "Ali Sign Date", default_value: currentDate, readonly: true },
      {
        name: "Ali Signature",
        default_value:
          "https://drive.google.com/file/d/1VRFhvj6H-66IGkO3Mbc2tx9bnswIUKxV",
        readonly: true,
      },
    ],
  };
}

/**
 * Helper function to create DocuSeal Master Strategist role
 */
function createDocuSealMasterStrategistRole(projectDetails: any) {
  return {
    role: "Surge Master Strategist",
    email: projectDetails?.contactDetails?.contact.contactEmail,
    fields: [
      {
        name: "MS Full Name",
        default_value: projectDetails?.contactDetails?.contact.name,
        readonly: true,
      },
      { name: "MS Title", default_value: "Master Strategist", readonly: true },
    ],
  };
}

/**
 * Helper function to create DocuSeal Client role
 */
function createDocuSealClientRole(projectDetails: any) {
  return {
    role: "Client",
    email: projectDetails?.contactDetails?.contact?.contactEmail,
    fields: [
      {
        name: "Property Address",
        default_value: projectDetails?.organizationDetails?.address || "",
        readonly: true,
      },
      {
        name: "Client Company Name",
        default_value: projectDetails?.contactDetails?.companyName || "",
        readonly: true,
      },
    ],
  };
}

/**
 * Helper function to process Stripe invoice
 */
async function processStripeInvoice(projectDetails: any, opportunity: any) {
  // Log received object
  console.log('processStripeInvoice received:', projectDetails);
  if (typeof projectDetails?.depositAmount !== 'number' || isNaN(projectDetails.depositAmount)) {
    console.error("Invalid depositAmount for Stripe invoice", projectDetails?.depositAmount);
    return;
  }
  // Fallback logic for client email and name
  let clientEmail = projectDetails?.contactDetails?.contact?.contactEmail;
  let clientName = projectDetails?.contactDetails?.contact?.name;
  if (!clientEmail) {
    clientEmail = projectDetails?.userEmail || projectDetails?.userId?.email;
  }
  if (!clientName) {
    clientName = projectDetails?.userId?.firstName || projectDetails?.userId?.name;
  }
  // Logging for debugging
  console.log('[Stripe Invoice] Using clientEmail:', clientEmail, 'clientName:', clientName);
  console.log('[Stripe Invoice] Full projectDetails object:', JSON.stringify(projectDetails, null, 2));

  const invoiceResult = await createAndSendStripeInvoice(
    clientEmail,
    clientName,
    projectDetails?.depositAmount,
    opportunity.projectId
  );

  console.log("invoiceResult", invoiceResult);

  if (invoiceResult.success && invoiceResult.invoice) {
    opportunity.stripeDepositInvoiceId = invoiceResult.invoice.id;
    opportunity.stripeDepositInvoiceUrl =
      invoiceResult.invoice.hosted_invoice_url;
    await opportunity.save();

    // Also persist invoice to Final Proposal status documents so UI can reflect pending state
    try {
      await connectDB();
      await FinalProposalStatus.updateOne(
        { projectId: opportunity.projectId },
        {
          $set: {
            stripeDepositInvoiceId: invoiceResult.invoice.id,
            stripeDepositInvoiceUrl: invoiceResult.invoice.hosted_invoice_url,
            'depositPaid.completed': false,
          },
        },
        { upsert: true }
      );
      await FinalProposalDoc.findOneAndUpdate(
        { projectId: opportunity.projectId },
        {
          $set: {
            depositPaid: false,
          },
        },
        { upsert: true, new: true }
      );
    } catch (e) {
      console.error('[Final Proposal] Failed to upsert invoice metadata', e);
    }
  } else {
    console.error("Failed to create Stripe invoice");
  }
}
