"use server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/model/product/product";
import { SubTask } from "@/model/subtasks";
import Installation from "@/model/task/installation";
import Opportunity from "@/model/task/oppurtunity";
import User from "@/model/user";
import Lead from "@/model/task/lead";
import { currentUser } from "@clerk/nextjs/server";
import { EmailService } from "@/services/email.service";
import Detail from "@/model/details";
import { CreateActivity } from "./activity";

export async function installationEquipmentOrderedAction(projectId: string) {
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

    await Installation.create({
      projectId,
      createdBy: user!._id,
      equipmentOrdered: true,
    });
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "installation",
      productId: projectId,
      operation: "create",
      customMessage: `Installation equipment ordered successfully`,
    });
    return {
      success: true,
      message: "Installation equipment ordered successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function installationEquipmentShippedAction(projectId: string) {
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

    await Installation.findOneAndUpdate(
      { projectId },
      {
        $set: {
          equipmentShipped: true,
          equipmentShippedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "installation",
      productId: projectId,
      operation: "update",
      customMessage: `Installation equipment shipped successfully`,
    });

    // Fetch project details for email
    const product = await Product.findOne({ productID: projectId });
    const lead = await Lead.findOne({ projectId });
    const details = await Detail.findOne({ productID: projectId });

    // Get seller email from product and user
    let sellerEmail = "";
    let sellerName = "Seller";
    if (product?.userId) {
      const seller = await User.findById(product.userId);
      sellerEmail = seller?.email || "";
      sellerName = seller?.firstName
        ? `${seller.firstName} ${seller.lastName || ""}`.trim()
        : "Seller";
    }

    // Get mentor email from lead
    const mentorEmail = lead?.mentor?.mentorId || "";
    const mentorName = lead?.mentor?.mentorName || "Mentor";

    const teamEmail = "projects@usesurge.com";
    const projectName =
      details?.contactDetails?.companyName ||
      product?.contactDetails?.companyName ||
      product?.name ||
      "Project";

    console.log(`[EquipmentShipped] Email details:`, {
      sellerEmail,
      sellerName,
      mentorEmail,
      mentorName,
      teamEmail,
      projectName,
      leadFound: !!lead,
      detailsFound: !!details,
    });

    // Filter out empty emails
    const recipientEmails = [sellerEmail, mentorEmail, teamEmail].filter(
      (email) => email
    );

    // Send Equipment Shipped email
    try {
      // Modify the call to sendEmailWithTemplate to accept an array of recipients if needed
      // or loop through recipients and call sendEmailWithTemplate for each.
      // Based on EmailService.sendEquipmentShipped, it expects individual emails.
      // Let's adjust the logic to only send if the email is valid.

      if (sellerEmail) {
        await EmailService.sendEquipmentShipped({
          sellerEmail,
          mentorEmail: "", // Send individually, so only include relevant email
          teamEmail: "", // Send individually
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentShippedAction] Equipment Shipped email sent to Seller for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Equipment Shipped email sent to Seller for projectId: ${projectId}`,
        });
      }
      if (mentorEmail) {
        await EmailService.sendEquipmentShipped({
          sellerEmail: "", // Send individually
          mentorEmail,
          teamEmail: "", // Send individually
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentShippedAction] Equipment Shipped email sent to Mentor for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Equipment Shipped email sent to Mentor for projectId: ${projectId}`,
        });
      }
      if (teamEmail) {
        await EmailService.sendEquipmentShipped({
          sellerEmail: "", // Send individually
          mentorEmail: "", // Send individually
          teamEmail,
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentShippedAction] Equipment Shipped email sent to Team for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Equipment Shipped email sent to Team for projectId: ${projectId}`,
        });
      }
    } catch (emailError) {
      console.error(
        `[installationEquipmentShippedAction] Failed to send Equipment Shipped email for projectId: ${projectId}`,
        emailError
      );
    }

    return {
      success: true,
      message: "Equipment shipped successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function installationEquipmentLandedAction(projectId: string) {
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

    await Installation.findOneAndUpdate(
      { projectId },
      {
        $set: {
          equipmentLanded: true,
          equipmentLandedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "installation",
      productId: projectId,
      operation: "update",
      customMessage: `Installation equipment landed successfully`,
    });
    // Fetch project details for email
    const product = await Product.findOne({ productID: projectId });
    const lead = await Lead.findOne({ projectId });
    const details = await Detail.findOne({ productID: projectId });

    // Get seller email from product and user
    let sellerEmail = "";
    let sellerName = "Seller";
    if (product?.userId) {
      const seller = await User.findById(product.userId);
      sellerEmail = seller?.email || "";
      sellerName = seller?.firstName
        ? `${seller.firstName} ${seller.lastName || ""}`.trim()
        : "Seller";
    }

    // Get mentor email from lead
    const mentorEmail = lead?.mentor?.mentorId || "";
    const mentorName = lead?.mentor?.mentorName || "Mentor";

    const teamEmail = "projects@usesurge.com";
    const projectName =
      details?.contactDetails?.companyName ||
      product?.contactDetails?.companyName ||
      product?.name ||
      "Project";

    console.log(`[EquipmentLanded] Email details:`, {
      sellerEmail,
      sellerName,
      mentorEmail,
      mentorName,
      teamEmail,
      projectName,
      leadFound: !!lead,
      detailsFound: !!details,
    });

    // Filter out empty emails
    const recipientEmails = [sellerEmail, mentorEmail, teamEmail].filter(
      (email) => email
    );

    // Send Equipment Landed email
    try {
      // Based on EmailService.sendEquipmentLanded, it expects individual emails.
      // Let's adjust the logic to only send if the email is valid.

      if (sellerEmail) {
        await EmailService.sendEquipmentLanded({
          sellerEmail,
          mentorEmail: "", // Send individually
          teamEmail: "", // Send individually
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentLandedAction] Equipment Landed email sent to Seller for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Equipment Landed email sent to Seller for projectId: ${projectId}`,
        });
      }
      if (mentorEmail) {
        await EmailService.sendEquipmentLanded({
          sellerEmail: "", // Send individually
          mentorEmail,
          teamEmail: "", // Send individually
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentLandedAction] Equipment Landed email sent to Mentor for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Equipment Landed email sent to Mentor for projectId: ${projectId}`,
        });
      }
      if (teamEmail) {
        await EmailService.sendEquipmentLanded({
          sellerEmail: "", // Send individually
          mentorEmail: "", // Send individually
          teamEmail,
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentLandedAction] Equipment Landed email sent to Team for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Equipment Landed email sent to Team for projectId: ${projectId}`,
        });
      }
    } catch (emailError) {
      console.error(
        `[installationEquipmentLandedAction] Failed to send Equipment Landed email for projectId: ${projectId}`,
        emailError
      );
    }

    return {
      success: true,
      message: "Equipment landed successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function installationEquipmentStartedAction(projectId: string) {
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

    await Installation.findOneAndUpdate(
      { projectId },
      {
        $set: {
          installationStarted: true,
          installationStartedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "installation",
      productId: projectId,
      operation: "update",
      customMessage: `Installation started successfully`,
    });
    // Fetch project details for email
    const product = await Product.findOne({ productID: projectId });
    const lead = await Lead.findOne({ projectId });
    const details = await Detail.findOne({ productID: projectId });

    // Get seller email from product and user
    let sellerEmail = "";
    let sellerName = "Seller";
    if (product?.userId) {
      const seller = await User.findById(product.userId);
      sellerEmail = seller?.email || "";
      sellerName = seller?.firstName
        ? `${seller.firstName} ${seller.lastName || ""}`.trim()
        : "Seller";
    }

    // Get mentor email from lead
    const mentorEmail = lead?.mentor?.mentorId || "";
    const mentorName = lead?.mentor?.mentorName || "Mentor";

    const teamEmail = "projects@usesurge.com";
    const projectName =
      details?.contactDetails?.companyName ||
      product?.contactDetails?.companyName ||
      product?.name ||
      "Project";

    console.log(`[EquipmentLanded] Email details:`, {
      sellerEmail,
      sellerName,
      mentorEmail,
      mentorName,
      teamEmail,
      projectName,
      leadFound: !!lead,
      detailsFound: !!details,
    });

    // Filter out empty emails
    const recipientEmails = [sellerEmail, mentorEmail, teamEmail].filter(
      (email) => email
    );

    // Send Installation Started email
    try {
      // Based on EmailService.sendInstallationStarted, it expects individual emails.
      // Let's adjust the logic to only send if the email is valid.

      if (sellerEmail) {
        await EmailService.sendInstallationStarted({
          sellerEmail,
          mentorEmail: "", // Send individually
          teamEmail: "", // Send individually
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentStartedAction] Installation Started email sent to Seller for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "update",
          customMessage: `Installation Started email sent to Seller for projectId: ${projectId}`,
        });
      }
      if (mentorEmail) {
        await EmailService.sendInstallationStarted({
          sellerEmail: "", // Send individually
          mentorEmail,
          teamEmail: "", // Send individually
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentStartedAction] Installation Started email sent to Mentor for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Installation Started email sent to Mentor for projectId: ${projectId}`,
        });
      }
      if (teamEmail) {
        await EmailService.sendInstallationStarted({
          sellerEmail: "", // Send individually
          mentorEmail: "", // Send individually
          teamEmail,
          projectName,
          projectId,
        });
        console.log(
          `[installationEquipmentStartedAction] Installation Started email sent to Team for projectId: ${projectId}`
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          productId: projectId,
          operation: "send",
          customMessage: `Installation Started email sent to Team for projectId: ${projectId}`,
        });
      }
    } catch (emailError) {
      console.error(
        `[installationEquipmentStartedAction] Failed to send Installation Started email for projectId: ${projectId}`,
        emailError
      );
    }

    return {
      success: true,
      message: "Installation started successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function installationEquipmentCompletedAction(projectId: string) {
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

    // Get seller email from product and user
    let sellerEmail = "";
    let sellerName = "Seller";
    if (product?.userId) {
      const seller = await User.findById(product.userId);
      sellerEmail = seller?.email || "";
      sellerName = seller?.firstName
        ? `${seller.firstName} ${seller.lastName || ""}`.trim()
        : "Seller";
    }

    // Get mentor email from lead
    const lead = await Lead.findOne({ projectId });
    const mentorEmail = lead?.mentor?.mentorId || "";
    const mentorName = lead?.mentor?.mentorName || "Mentor";

    console.log(`[InstallationCompleted] Email details:`, {
      sellerEmail,
      sellerName,
      mentorEmail,
      mentorName,
      projectCompanyName,
      projectContactName,
      netSystemCost,
      invoiceAmount: netSystemCost * 0.35,
    });

    // Calculate 35% of netSystemCost
    const invoiceAmount = netSystemCost * 0.35;

    // 1. Send Stripe Invoice
    console.log(
      `[installationEquipmentCompletedAction] Sending Stripe invoice for ${invoiceAmount} to ${projectContactName} (${projectCompanyName})`
    );

    try {
      const Stripe = require("stripe");
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
        apiVersion: "2025-02-24.acacia",
      });

      const clientEmail = detail.contactDetails?.contact?.contactEmail;
      if (!clientEmail) {
        console.error(
          `[InstallationCompleted] No client email found for projectId: ${projectId}`
        );
      } else {
        console.log(
          `[InstallationCompleted] Creating Stripe customer for: ${clientEmail}`
        );

        // Create Stripe customer
        const customer = await stripe.customers.create({
          email: clientEmail,
          name: projectContactName,
        });

        console.log(`[InstallationCompleted] Stripe customer created:`, {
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
            type: "installation_35_percent",
          },
        });

        console.log(`[InstallationCompleted] Invoice created:`, {
          invoiceId: invoice.id,
          customerId: invoice.customer,
          status: invoice.status,
          amountDue: invoice.amount_due,
        });

        // Add invoice item (35% of netSystemCost)
        const invoiceItem = await stripe.invoiceItems.create({
          customer: customer.id,
          invoice: invoice.id,
          amount: Math.round(invoiceAmount * 100), // Stripe expects cents
          currency: "usd",
          description: "35% Payment for Installation Completed",
        });

        console.log(`[InstallationCompleted] Invoice item added:`, {
          itemId: invoiceItem.id,
          amount: invoiceItem.amount,
          description: invoiceItem.description,
        });

        // Finalize and send invoice
        console.log(`[InstallationCompleted] Finalizing invoice...`);
        await stripe.invoices.finalizeInvoice(invoice.id);

        console.log(
          `[InstallationCompleted] Sending invoice to: ${clientEmail}`
        );
        const sentInvoice = await stripe.invoices.sendInvoice(invoice.id);

        console.log(
          `[InstallationCompleted] ✅ 35% INVOICE SENT SUCCESSFULLY!`,
          {
            projectId: projectId,
            invoiceId: sentInvoice.id,
            clientEmail: clientEmail,
            clientName: projectContactName,
            amount: `$${invoiceAmount.toLocaleString()}`,
            hostedInvoiceUrl: sentInvoice.hosted_invoice_url,
          }
        );
      }
    } catch (stripeError) {
      console.error(
        `[InstallationCompleted] Error generating Stripe invoice:`,
        stripeError
      );
    }

    // 2. Send email [33] to all parties
    try {
      // Send to Seller
      if (sellerEmail) {
        await EmailService.sendInstallationCompleted({
          sellerEmail: sellerEmail,
          mentorEmail: "",
          teamEmail: "",
          projectName: projectCompanyName,
          projectContactName: projectContactName,
          netSystemCost: netSystemCost,
          projectId: projectId,
        });
        console.log(
          `[installationEquipmentCompletedAction] Installation Completed email sent to Seller for projectId: ${projectId}`
        );
      }

      // Send to Mentor
      if (mentorEmail) {
        await EmailService.sendInstallationCompleted({
          sellerEmail: "",
          mentorEmail: mentorEmail,
          teamEmail: "",
          projectName: projectCompanyName,
          projectContactName: projectContactName,
          netSystemCost: netSystemCost,
          projectId: projectId,
        });
        console.log(
          `[installationEquipmentCompletedAction] Installation Completed email sent to Mentor for projectId: ${projectId}`
        );
      }

      // Send to Team
      await EmailService.sendInstallationCompleted({
        sellerEmail: "",
        mentorEmail: "",
        teamEmail: "projects@usesurge.com",
        projectName: projectCompanyName,
        projectContactName: projectContactName,
        netSystemCost: netSystemCost,
        projectId: projectId,
      });
      console.log(
        `[installationEquipmentCompletedAction] Installation Completed email sent to Team for projectId: ${projectId}`
      );

      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "email-service",
        productId: projectId,
        operation: "update",
        customMessage: `Installation Completed emails sent for projectId: ${projectId}`,
      });
    } catch (emailError) {
      console.error(
        `[installationEquipmentCompletedAction] Failed to send Installation Completed emails for projectId: ${projectId}`,
        emailError
      );
    }

    // Update installation status
    await Installation.findOneAndUpdate(
      { projectId },
      {
        $set: {
          installationCompleted: true,
          installationCompletedAt: new Date(),
          thirtyFivePercentPaid: false, // Set to false, to be updated by webhook
        },
      },
      { new: true, upsert: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "installation",
      productId: projectId,
      operation: "update",
      customMessage: `Installation completed successfully`,
    });

    return { success: true, message: "Installation completed successfully" };
  } catch (error) {
    console.error("Error in installationEquipmentCompletedAction:", error);
    return { success: false, message: "Failed to complete installation" };
  }
}
