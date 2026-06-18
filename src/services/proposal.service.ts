import { connectDB } from "@/lib/mongodb";
import { EmailService } from "./email.service";
import { uploadToS3 } from "@/lib/s3";
import { stripe } from "@/lib/stripe";
import docuseal from "@docuseal/api";
docuseal.configure({
  key: process.env.DOCUSEAL_API_KEY,
  url: "https://api.docuseal.com"
});
import ProposalDetails from "@/model/task/proposal";
import Lead from "@/model/task/lead";
import Detail from "@/model/details";
import QuickQuoted from "@/model/task/quickquoted";

const commissionSplitOptions = {
  "25/75 ES/MS": { ES: 0.25, MS: 0.75 },
  "50/50 ES/MS": { ES: 0.5, MS: 0.5 },
  "75/25 ES/MS": { ES: 0.75, MS: 0.25 }
};

export class ProposalService {
  static async calculateAndSaveQuickQuote(
    projectId: string,
    formData: {
      proposal: File;
      systemSize: number;
      pricePerWatt: number;
      surgeMarkupPerWatt: number;
      totalIncentiveAmount: number;
      commissionSplit: "25/75 ES/MS" | "50/50 ES/MS" | "75/25 ES/MS";
    }
  ) {
    await connectDB();

    // Upload proposal to S3
    const fileLink = await uploadToS3(formData.proposal);

    // Calculate financials
    const {
      systemSize,
      pricePerWatt,
      surgeMarkupPerWatt,
      totalIncentiveAmount,
      commissionSplit
    } = formData;

    const grossSystemCost = systemSize * 1000 * pricePerWatt;
    const surgeMargin = systemSize * 1000 * surgeMarkupPerWatt;
    const netSystemCost = grossSystemCost - totalIncentiveAmount;
    const sponsorPayout = surgeMargin * 0.1;
    
    let surgeProfit = 0;
    if (systemSize < 500) {
      surgeProfit = surgeMargin * 0.2;
    } else if (systemSize < 1000) {
      surgeProfit = surgeMargin * 0.25;
    } else if (systemSize < 1500) {
      surgeProfit = surgeMargin * 0.3;
    } else if (systemSize < 2000) {
      surgeProfit = surgeMargin * 0.35;
    } else {
      surgeProfit = surgeMargin * 0.4;
    }

    const totalCommissionPayouts = surgeMargin - sponsorPayout - surgeProfit;
    const sellerCommission = totalCommissionPayouts * commissionSplitOptions[commissionSplit].ES;
    const mentorCommission = totalCommissionPayouts * commissionSplitOptions[commissionSplit].MS;

    let depositAmount = 0;
    if (systemSize < 100) {
      depositAmount = 1000;
    } else if (systemSize < 250) {
      depositAmount = 2500;
    } else {
      depositAmount = 5000;
    }

    // Save to database
    const proposalDetails = await ProposalDetails.create({
      projectId,
      proposalFile: fileLink,
      systemSize,
      pricePerWatt,
      surgeMarkupPerWatt,
      totalIncentiveAmount,
      commissionSplit,
      grossSystemCost,
      surgeCommissionPool: surgeMargin,
      netSystemCost,
      sponsorPayout,
      surgeProfit,
      totalCommissionPayouts,
      sellerCommission,
      mentorCommission,
      depositAmount
    });

    // Send email to seller and mentor
    try {
      console.log("[Quick Quote] Attempting to send proposal ready email...");
      const lead = await Lead.findOne({ projectId });
      const details = await Detail.findOne({ productID: projectId });
      const sellerEmail = details?.contactDetails?.contact?.contactEmail;
      const sellerName = details?.contactDetails?.contact?.name || "Seller";
      const mentorEmail = lead?.mentor?.mentorId;
      const mentorName = lead?.mentor?.mentorName || "Mentor";
      const projectName = details?.contactDetails?.companyName || "Project";
      const EmailService = await import("@/services/email.service").then(m => m.EmailService);
      if (sellerEmail && mentorEmail) {
        await EmailService.sendQuickQuoteReady({
          sellerEmail,
          mentorEmail,
          sellerName,
          mentorName,
          projectName,
          projectId
        });
        console.log("[Quick Quote] Proposal ready email sent to seller and mentor.");
      } else {
        console.warn("[Quick Quote] Missing seller or mentor email, email not sent.");
      }
    } catch (err) {
      console.error("[Quick Quote] Failed to send proposal ready email:", err);
    }

    return proposalDetails;
  }

  static async processClientReviewComplete(
    projectId: string,
    reviewData: {
      status: string;
      reasonText?: string;
      sellerName: string;
      projectName: string;
      projectAddress: string;
      companyName: string;
    }
  ) {
    console.log('[processClientReviewComplete] called with:', { projectId, reviewData });
    await connectDB();

    // Fetch proposal details for systemSize and depositAmount
    const proposalDetails = await ProposalDetails.findOne({ projectId });
    if (!proposalDetails) throw new Error("Proposal details not found");

    // Fetch mentor info from Lead
    const lead = await Lead.findOne({ projectId });
    const mentorEmail = lead?.mentor?.mentorId;
    const mentorName = lead?.mentor?.mentorName;
    if (!mentorEmail || !mentorName) {
      throw new Error("Mentor email and name are required for Docuseal submission.");
    }

    // Fetch client info from Detail
    const detail = await Detail.findOne({ productID: projectId });
    let clientEmail = detail?.contactDetails?.contact?.contactEmail;
    let clientName = detail?.contactDetails?.contact?.name;
    // Fallback to userEmail or userId.email if contactEmail is missing
    if (!clientEmail) {
      clientEmail = detail?.userEmail || detail?.userId?.email;
    }
    if (!clientName) {
      clientName = detail?.userId?.firstName || detail?.userId?.name;
    }
    // Log to server console
    console.log('[Stripe Invoice] Using clientEmail:', clientEmail, 'clientName:', clientName);
    // Log the full detail object for browser debugging
    console.log('[Stripe Invoice] Full detail object:', JSON.stringify(detail, null, 2));
    // Defensive logging and checks
    if (!clientEmail || typeof clientEmail !== 'string' || !clientEmail.includes('@')) {
      console.error('[Stripe Invoice] Missing or invalid client email:', clientEmail);
      throw new Error('Client email is missing or invalid. Cannot create Stripe invoice. [Debug info: ' + clientEmail + ', ' + clientName + ']');
    }
    if (!clientName || typeof clientName !== 'string') {
      console.error('[Stripe Invoice] Missing or invalid client name:', clientName);
      throw new Error('Client name is missing or invalid. Cannot create Stripe invoice. [Debug info: ' + clientEmail + ', ' + clientName + ']');
    }
    // Log right before Stripe call
    console.log('About to create Stripe customer with:', { email: clientEmail, name: clientName });

    // Update proposal details
    await ProposalDetails.findOneAndUpdate(
      { projectId },
      {
        clientReviewStatus: reviewData.status,
        clientReviewStatusNotes: reviewData.reasonText
      }
    );

    // Mark client review as completed in QuickQuoted
    await QuickQuoted.updateOne(
      { projectId },
      { $set: { 'clientReviewCompleted.completed': true } }
    );

    // Handle different statuses
    if (reviewData.status === "Closed, ready to send LOI") {
      // Send LOI via Docuseal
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
                default_value: proposalDetails.systemSize,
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
                default_value: reviewData.projectAddress,
                readonly: true
              },
              {
                name: "Client Company Name",
                default_value: reviewData.companyName,
                readonly: true
              }
            ]
          }
        ]
      });

      // Create Stripe invoice
      const customer = await stripe.customers.create({
        email: clientEmail,
        name: clientName
      });

      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 0,
        metadata: { projectId }
      });

      await stripe.invoiceItems.create({
        customer: customer.id,
        invoice: invoice.id,
        amount: proposalDetails.depositAmount * 100,
        currency: "usd",
        description: "Deposit for Surge Solar Install"
      });

      await stripe.invoices.finalizeInvoice(invoice.id);
      await stripe.invoices.sendInvoice(invoice.id);

      // Update proposal with Docuseal and Stripe info
      await ProposalDetails.findOneAndUpdate(
        { projectId },
        {
          docusealLOISubmissionId: docusealSubmission.id,
          stripeDepositInvoiceId: invoice.id,
          stripeDepositInvoiceUrl: invoice.hosted_invoice_url
        }
      );

      // Send email notifications
      await EmailService.sendLOIReadyForSignature({
        clientEmail,
        clientName,
        projectName: reviewData.projectName,
        projectId
      });

    } else if (reviewData.status === "adjustments_needed") {
      // Send adjustments email to projects@usesurge.com
      console.log('[ClientReviewCompleted] Preparing to send adjustments email to projects@usesurge.com for project:', projectId);
      try {
        await EmailService.sendProposalAdjustmentsNeeded({
          teamEmail: "projects@usesurge.com",
          sellerName: reviewData.sellerName,
          clientName,
          projectName: reviewData.projectName,
          adjustments: reviewData.reasonText || "",
          projectId
        });
        console.log('[ClientReviewCompleted] Adjustments email sent SUCCESSFULLY to projects@usesurge.com for project:', projectId);
      } catch (err) {
        console.error('[ClientReviewCompleted] ERROR sending adjustments email to projects@usesurge.com for project:', projectId, err);
      }
    } else {
      // Send status notification
      await EmailService.sendClientReviewStatus({
        teamEmail: "projects@usesurge.com",
        sellerName: reviewData.sellerName,
        clientName,
        projectName: reviewData.projectName,
        status: reviewData.status,
        notes: reviewData.reasonText,
        projectId
      });
    }
  }
} 