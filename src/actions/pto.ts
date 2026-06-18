"use server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/model/product/product";
import { SubTask } from "@/model/subtasks";
import Installation from "@/model/task/installation";
import Opportunity from "@/model/task/oppurtunity";
import PTO from "@/model/task/pto";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import { EmailService } from "@/services/email.service";
import Detail from "@/model/details";
import Lead from "@/model/task/lead";
import { CreateActivity } from "./activity";

export async function ptoInspectionScheduledAction(projectId: string) {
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

    await PTO.create({
      projectId,
      createdBy: user!._id,
      ptoInspectionScheduled: true,
      ptoInspectionScheduledAt: new Date(),
    });

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "pto",
      productId: projectId,
      operation: "scheduled",
      customMessage: `PTO inspection scheduled successfully`,
    });

    // Fetch project details for email
    const product = await Product.findOne({ productID: projectId });
    const lead = await Lead.findOne({ projectId });
    const projectName =
      product?.contactDetails?.companyName || product?.name || "Project";
    const sellerEmail = product?.userEmail || "";
    const mentorEmail = lead?.mentor?.mentorId || "";

    // Prepare recipients for email [36]
    const recipients = [
      { email: "projects@usesurge.com", name: "Team" },
      { email: sellerEmail, name: "Seller" },
      { email: mentorEmail, name: "Mentor" },
    ].filter((r) => r.email); // Filter out recipients with empty emails

    console.log(`[PTOInspectionScheduled] Email [36] recipients:`, {
      projectId,
      projectName,
      recipients: recipients.map((r) => ({ name: r.name, email: r.email })),
    });

    // Send email [36]
    try {
      const emailPromises = recipients.map((recipient) =>
        EmailService.sendInspectionScheduled({
          sellerEmail: recipient.name === "Seller" ? recipient.email : "",
          mentorEmail: recipient.name === "Mentor" ? recipient.email : "",
          teamEmail: recipient.name === "Team" ? recipient.email : "",
          projectName,
          projectId,
        })
      );
      await Promise.all(emailPromises);
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "update",
        customMessage: `PTO inspection scheduled email sent`,
      });
      console.log(
        `[PTOInspectionScheduled] ✅ Email [36] sent successfully for projectId: ${projectId}`
      );
    } catch (emailError) {
      console.error(
        `[PTOInspectionScheduled] ❌ Failed to send email [36] for projectId: ${projectId}`,
        emailError
      );
    }

    return {
      success: true,
      message: "PTO inspection scheduled successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function ptoInspectionCompletedAction(projectId: string) {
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

    // Fetch necessary project details
    const product = await Product.findOne({ productID: projectId });
    const detail = await Detail.findOne({ productID: projectId });
    const opportunity = await Opportunity.findOne({ projectId: projectId });

    if (!product || !detail || !opportunity) {
      return { success: false, message: "Project details not found" };
    }

    const netSystemCost = opportunity.quickQuoteGenerated?.netSystemCost || 0;
    const projectCompanyName =
      detail.contactDetails?.companyName || detail.name || "Project";
    const projectContactName = detail.contactDetails?.contact?.name || "Client";

    const sellerEmail = product.userEmail || "";
    const lead = await Lead.findOne({ projectId });
    const mentorEmail = lead?.mentor?.mentorId || "";

    // Calculate 5% of netSystemCost
    const invoiceAmount = netSystemCost * 0.05;

    // 1. Send Stripe Invoice for 5% payment
    console.log(
      `[ptoInspectionCompletedAction] Sending Stripe invoice for ${invoiceAmount} to ${projectContactName} (${projectCompanyName})`
    );

    try {
      const Stripe = require("stripe");
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
        apiVersion: "2025-02-24.acacia",
      });

      const clientEmail = detail.contactDetails?.contact?.contactEmail;
      if (!clientEmail) {
        console.error(
          `[PTOInspectionCompleted] No client email found for projectId: ${projectId}`
        );
      } else {
        console.log(
          `[PTOInspectionCompleted] Creating Stripe customer for: ${clientEmail}`
        );

        // Create Stripe customer
        const customer = await stripe.customers.create({
          email: clientEmail,
          name: projectContactName,
        });

        console.log(`[PTOInspectionCompleted] Stripe customer created:`, {
          customerId: customer.id,
          email: customer.email,
          name: customer.name,
        });

        // Create invoice
        const invoice = await stripe.invoices.create({
          customer: customer.id,
          collection_method: "send_invoice",
          days_until_due: 0,
          metadata: {
            projectId,
            type: "pto_5_percent",
          },
        });

        console.log(`[PTOInspectionCompleted] Invoice created:`, {
          invoiceId: invoice.id,
          customerId: invoice.customer,
          status: invoice.status,
          amountDue: invoice.amount_due,
        });

        // Add invoice item (5% of netSystemCost)
        const invoiceItem = await stripe.invoiceItems.create({
          customer: customer.id,
          invoice: invoice.id,
          amount: Math.round(invoiceAmount * 100), // Stripe expects cents
          currency: "usd",
          description: "5% Payment for PTO Inspection Completed",
        });

        console.log(`[PTOInspectionCompleted] Invoice item added:`, {
          itemId: invoiceItem.id,
          amount: invoiceItem.amount,
          description: invoiceItem.description,
        });

        // Finalize and send invoice
        console.log(`[PTOInspectionCompleted] Finalizing invoice...`);
        await stripe.invoices.finalizeInvoice(invoice.id);

        console.log(
          `[PTOInspectionCompleted] Sending invoice to: ${clientEmail}`
        );
        const sentInvoice = await stripe.invoices.sendInvoice(invoice.id);

        console.log(
          `[PTOInspectionCompleted] ✅ 5% INVOICE SENT SUCCESSFULLY!`,
          {
            projectId: projectId,
            invoiceId: sentInvoice.id,
            clientEmail: clientEmail,
            clientName: projectContactName,
            amount: `$${invoiceAmount.toLocaleString()}`,
            hostedInvoiceUrl: sentInvoice.hosted_invoice_url,
          }
        );

        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "stripe",
          operation: "create",
          productId: projectId,
          customMessage: `5% PTO invoice sent to ${clientEmail}`,
        });
      }
    } catch (stripeError) {
      console.error(
        `[PTOInspectionCompleted] Error generating Stripe invoice:`,
        stripeError
      );
    }

    // 2. Send email [37]
    console.log(`[PTOInspectionCompleted] Email [37] recipients:`, {
      projectId,
      projectCompanyName,
      projectContactName,
      netSystemCost,
      sellerEmail,
      mentorEmail,
      teamEmail: "projects@usesurge.com",
    });

    try {
      await EmailService.sendInspectionCompleted({
        sellerEmail: sellerEmail,
        mentorEmail: mentorEmail,
        teamEmail: "projects@usesurge.com",
        projectName: projectCompanyName,
        projectContactName: projectContactName,
        netSystemCost: netSystemCost,
        projectId: projectId,
      });
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "update",
        customMessage: `PTO inspection completed email sent`,
      });
      console.log(
        `[PTOInspectionCompleted] ✅ Email [37] sent successfully for projectId: ${projectId}`
      );
    } catch (emailError) {
      console.error(
        `[PTOInspectionCompleted] ❌ Failed to send email [37] for projectId: ${projectId}`,
        emailError
      );
    }

    await PTO.findOneAndUpdate(
      { projectId },
      {
        $set: {
          inspectionCompleted: true,
          inspectionCompletedAt: new Date(),
          fivePercentPaid: false, // Set to false, to be updated by webhook
        },
      },
      { new: true, upsert: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "pto",
      productId: projectId,
      operation: "update",
      customMessage: `PTO inspection completed successfully`,
    });

    return {
      success: true,
      message: "PTO inspection completed successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function ptoSystemSwitchedOnAction(projectId: string) {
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

    // Fetch necessary project details for email
    const product = await Product.findOne({ productID: projectId });
    const opportunity = await Opportunity.findOne({ projectId: projectId });

    if (!product || !opportunity) {
      return { success: false, message: "Project details not found" };
    }

    const projectName =
      product.contactDetails?.companyName || product.name || "Project";
    const sellerEmail = product.userEmail || "";
    const lead = await Lead.findOne({ projectId });
    const mentorEmail = lead?.mentor?.mentorId || "";
    const systemSize = opportunity.quickQuoteGenerated?.systemSize || 0; // Assuming systemSize is here

    await PTO.findOneAndUpdate(
      { projectId },
      {
        $set: {
          systemSwitchedOn: true,
          systemSwitchedOnAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "pto",
      productId: projectId,
      operation: "update",
      customMessage: `PTO system switched on successfully`,
    });
    // Send email [39]
    console.log(`[PTOSystemSwitchedOn] Email [39] recipients:`, {
      projectId,
      projectName,
      systemSize,
      sellerEmail,
      mentorEmail,
      teamEmail: "projects@usesurge.com",
    });

    try {
      await EmailService.sendSystemSwitchedOn({
        sellerEmail,
        mentorEmail,
        teamEmail: "projects@usesurge.com",
        projectName,
        systemSize,
        projectId,
      });
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "update",
        customMessage: `PTO system switched on email sent`,
      });
      console.log(
        `[PTOSystemSwitchedOn] ✅ Email [39] sent successfully for projectId: ${projectId}`
      );
    } catch (emailError) {
      console.error(
        `[PTOSystemSwitchedOn] ❌ Failed to send email [39] for projectId: ${projectId}`,
        emailError
      );
    }

    return {
      success: true,
      message: "PTO system switched on successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function ptoPartyCompletedAction(projectId: string) {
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

    // Fetch necessary project details for email
    const product = await Product.findOne({ productID: projectId });
    const opportunity = await Opportunity.findOne({ projectId: projectId });

    if (!product || !opportunity) {
      return { success: false, message: "Project details not found" };
    }

    const projectName =
      product.contactDetails?.companyName || product.name || "Project";
    const sellerEmail = product.userEmail || "";
    const lead = await Lead.findOne({ projectId });
    const mentorEmail = lead?.mentor?.mentorId || "";
    const systemSize = opportunity.quickQuoteGenerated?.systemSize || 0; // Assuming systemSize is here

    const getPTORes = await PTO.findOneAndUpdate(
      { projectId },
      {
        $set: {
          ptoPartyCompleted: true,
          status: "completed",
          completedDate: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "pto",
      productId: projectId,
      operation: "update",
      customMessage: `PTO party completed successfully`,
    });
    // Send final congrats email [40]
    console.log(`[PTOPartyCompleted] Email [40] recipients:`, {
      projectId,
      projectName,
      systemSize,
      sellerEmail,
      mentorEmail,
    });

    try {
      await EmailService.sendProjectCompleted({
        sellerEmail,
        mentorEmail,
        projectName,
        systemSize,
        projectId,
      });
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "update",
        customMessage: `PTO party completed email sent`,
      });
      console.log(
        `[PTOPartyCompleted] ✅ Email [40] sent successfully for projectId: ${projectId}`
      );
    } catch (emailError) {
      console.error(
        `[PTOPartyCompleted] ❌ Failed to send email [40] for projectId: ${projectId}`,
        emailError
      );
    }

    const getSubTask = await SubTask.findOne({
      subTaskId: "pto",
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
          subTaskId: getPTORes?._id,
        },
      },
      { upsert: true, new: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "project",
      productId: projectId,
      operation: "update",
      customMessage: `Status updated & pto ID added`,
    });

    return {
      success: true,
      message: "PTO party completed successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

// Backend function to be called by Stripe webhook for 5% Paid (Task 38)
export async function handleFivePercentPaidWebhook(projectId: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    console.log(
      `[handleFivePercentPaidWebhook] Processing 5% payment for project: ${projectId}`
    );

    // Update PTO model: set fivePercentPaid to true
    await PTO.findOneAndUpdate(
      { projectId },
      { $set: { fivePercentPaid: true, fivePercentPaidAt: new Date() } },
      { new: true, upsert: true }
    );
    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "pto",
      productId: projectId,
      operation: "update",
      customMessage: `5% paid webhook processed`,
    });
    console.log(
      `[handleFivePercentPaidWebhook] fivePercentPaid set to true for project: ${projectId}`
    );

    // Fetch project details for email [38]
    const product = await Product.findOne({ productID: projectId });
    if (!product) {
      return { success: false, message: "Product not found for webhook" };
    }
    const projectName =
      product.contactDetails?.companyName || product.name || "Project";

    // Send email [38] to projects@usesurge.com
    try {
      await EmailService.sendFinalInvoicePaid({
        teamEmail: "projects@usesurge.com",
        projectName: projectName,
        projectId: projectId,
      });
      await CreateActivity(userEmail!, loginUser?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "update",
        customMessage: `Final invoice paid email sent`,
      });
      console.log(
        `[handleFivePercentPaidWebhook] Email [38] sent for projectId: ${projectId}`
      );
    } catch (emailError) {
      console.error(
        `[handleFivePercentPaidWebhook] Failed to send email [38] for projectId: ${projectId}`,
        emailError
      );
    }

    return { success: true, message: "5% payment processed successfully" };
  } catch (error: any) {
    console.error(
      "[handleFivePercentPaidWebhook] Error processing 5% payment:",
      error
    );
    return { success: false, error: error.message };
  }
}

// Backend function to be called by Stripe webhook for Commission M2 (Tasks 35a, 35b, 35c)
export async function handleCommissionM2Webhook(projectId: string) {
  try {
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    await connectDB();
    console.log(
      `[handleCommissionM2Webhook] Processing M2 commission for project: ${projectId}`
    );

    // Update Installation model: set commissionMTwo to true
    await Installation.findOneAndUpdate(
      { projectId },
      { $set: { commissionMTwo: true } },
      { new: true, upsert: true }
    );
    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "installation",
      productId: projectId,
      operation: "update",
      customMessage: `M2 commission set to true`,
    });
    console.log(
      `[handleCommissionM2Webhook] commissionMTwo set to true for project: ${projectId}`
    );

    // Fetch necessary project and user details for emails
    const product = await Product.findOne({ productID: projectId });
    const detail = await Detail.findOne({ productID: projectId });
    const opportunity = await Opportunity.findOne({ projectId: projectId });

    if (!product || !detail || !opportunity) {
      return {
        success: false,
        message: "Project details not found for webhook",
      };
    }

    const projectName =
      product.contactDetails?.companyName || product.name || "Project";
    const projectContactName = detail.contactDetails?.contact?.name || "Client";
    const sellerEmail = product.userEmail || "";
    const mentorEmail = product.mentor?.mentorId || "";

    const sellerCommission =
      opportunity.quickQuoteGenerated?.sellerCommission || 0;
    const mentorCommission =
      opportunity.quickQuoteGenerated?.mentorCommission || 0;

    // Fetch seller and mentor names if available
    let sellerName = "Seller";
    if (sellerEmail) {
      const sellerUser = await User.findOne({ email: sellerEmail });
      if (sellerUser) sellerName = sellerUser.firstName || sellerUser.email;
    }

    let mentorName = "Mentor";
    if (mentorEmail) {
      const mentorUser = await User.findOne({ email: mentorEmail });
      if (mentorUser) mentorName = mentorUser.firstName || mentorUser.email;
    }

    // 1. Initiate Commission Payout (Placeholder for M2 functionality)
    console.log(
      `[handleCommissionM2Webhook] Initiating Stripe payouts for Seller ($${
        0.8 * sellerCommission
      }) and Mentor ($${0.8 * mentorCommission})`
    );
    // TODO: Integrate Stripe service here for commission payouts
    // await StripeService.payoutCommission({
    //   sellerEmail,
    //   mentorEmail,
    //   sellerAmount: 0.8 * sellerCommission,
    //   mentorAmount: 0.8 * mentorCommission,
    // });

    // 2. Send emails [35a, 35b, 35c]
    try {
      await EmailService.sendCommissionM2({
        sellerEmail,
        mentorEmail,
        teamEmail: "projects@usesurge.com",
        sellerName,
        mentorName,
        projectName,
        projectContactName,
        sellerCommission,
        mentorCommission,
        projectId,
      });
      await CreateActivity(userEmail!, loginUser?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "send",
        customMessage: `Commission M2 processed successfully`,
      });
      console.log(
        `[handleCommissionM2Webhook] Emails [35a, 35b, 35c] sent for projectId: ${projectId}`
      );
    } catch (emailError) {
      console.error(
        `[handleCommissionM2Webhook] Failed to send commission emails for projectId: ${projectId}`,
        emailError
      );
    }

    return { success: true, message: "M2 commission processed successfully" };
  } catch (error: any) {
    console.error(
      "[handleCommissionM2Webhook] Error processing M2 commission:",
      error
    );
    return { success: false, error: error.message };
  }
}
