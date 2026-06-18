import { NextResponse } from "next/server";
import FinalContract from "@/model/task/final-contract";
import Opportunity from "@/model/task/oppurtunity";
import Detail from "@/model/details";
import { connectDB } from "@/lib/mongodb";
import { CreateActivity } from "@/actions/activity";
import { currentUser } from "@clerk/nextjs/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-02-24.acacia",
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const params = await context.params;
    const projectId = params.id;

    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    console.log(`[FinalContractSigned] Updating projectId: ${projectId}`);

    const result = await FinalContract.findOneAndUpdate(
      { projectId },
      {
        $set: {
          contractAgreementSigned: true,
          status: "completed",
        },
      },
      { upsert: true, new: true }
    );

    console.log(`[FinalContractSigned] Update result:`, {
      matchedCount: result ? 1 : 0,
      contractAgreementSigned: result?.contractAgreementSigned,
      status: result?.status,
    });

    if (!result) {
      return NextResponse.json(
        { error: "No matching final contract record found and not created." },
        { status: 404 }
      );
    }

    await CreateActivity(userEmail, loginUser?.firstName!, {
      messageType: "final-contract",
      operation: "update",
      productId: projectId,
      customMessage: `Final contract signed for project ${projectId}`,
    });

    // Generate and send 10% Stripe invoice
    try {
      const opportunity = await Opportunity.findOne({ projectId });
      const netSystemCost = opportunity?.quickQuoteGenerated?.netSystemCost;

      console.log(
        `[FinalContractSigned] Starting invoice generation for projectId: ${projectId}`
      );
      console.log(`[FinalContractSigned] Opportunity found:`, {
        projectId: opportunity?.projectId,
        netSystemCost: netSystemCost,
        hasQuickQuote: !!opportunity?.quickQuoteGenerated,
      });

      if (netSystemCost && opportunity) {
        console.log(
          `[FinalContractSigned] ✅ Generating 10% invoice for projectId: ${projectId}`
        );
        console.log(
          `[FinalContractSigned] 💰 Net System Cost: $${netSystemCost.toLocaleString()}`
        );
        console.log(
          `[FinalContractSigned] 💰 10% Amount: $${(
            netSystemCost * 0.1
          ).toLocaleString()}`
        );

        // Get client details from Detail document (same as LOI flow)
        const details = await Detail.findOne({ productID: projectId });
        const clientEmail = details?.contactDetails?.contact?.contactEmail;
        const clientName = details?.contactDetails?.contact?.name || "Client";

        console.log(`[FinalContractSigned] 📧 Client Details:`, {
          clientEmail: clientEmail,
          clientName: clientName,
          source: "details.contactDetails.contact.contactEmail",
          detailsFound: !!details,
          contactDetailsFound: !!details?.contactDetails,
          contactFound: !!details?.contactDetails?.contact,
        });

        if (!clientEmail) {
          console.error(
            `[FinalContractSigned] ❌ No client email found for projectId: ${projectId}`
          );
          console.log(`[FinalContractSigned] Detail document structure:`, {
            detailsFound: !!details,
            contactDetails: details?.contactDetails,
            contact: details?.contactDetails?.contact,
            contactEmail: details?.contactDetails?.contact?.contactEmail,
          });
        } else {
          console.log(
            `[FinalContractSigned] 🏗️ Creating Stripe customer for: ${clientEmail}`
          );

          // Create Stripe customer
          const customer = await stripe.customers.create({
            email: clientEmail,
            name: clientName,
          });

          console.log(`[FinalContractSigned] ✅ Stripe customer created:`, {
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
              type: "final_contract_10_percent",
            },
          });

          console.log(`[FinalContractSigned] 📄 Invoice created:`, {
            invoiceId: invoice.id,
            customerId: invoice.customer,
            status: invoice.status,
            amountDue: invoice.amount_due,
          });

          // Add invoice item (10% of netSystemCost)
          const invoiceItem = await stripe.invoiceItems.create({
            customer: customer.id,
            invoice: invoice.id,
            amount: Math.round(netSystemCost * 0.1 * 100), // Stripe expects cents
            currency: "usd",
            description: "10% Payment for Final Contract",
          });

          console.log(`[FinalContractSigned] 📋 Invoice item added:`, {
            itemId: invoiceItem.id,
            amount: invoiceItem.amount,
            description: invoiceItem.description,
          });

          // Finalize and send invoice
          console.log(`[FinalContractSigned] 🔄 Finalizing invoice...`);
          await stripe.invoices.finalizeInvoice(invoice.id);

          console.log(
            `[FinalContractSigned] 📤 Sending invoice to: ${clientEmail}`
          );
          const sentInvoice = await stripe.invoices.sendInvoice(invoice.id);

          console.log(
            `[FinalContractSigned] ✅ 10% INVOICE SENT SUCCESSFULLY!`,
            {
              projectId: projectId,
              invoiceId: sentInvoice.id,
              clientEmail: clientEmail,
              clientName: clientName,
              amount: `$${(netSystemCost * 0.1).toLocaleString()}`,
              hostedInvoiceUrl: sentInvoice.hosted_invoice_url,
            }
          );

          await CreateActivity(userEmail, loginUser?.firstName!, {
            messageType: "stripe",
            operation: "create",
            productId: projectId,
            customMessage: `10% Final Contract invoice sent to ${clientEmail}`,
          });
        }
      } else {
        console.error(
          `[FinalContractSigned] ❌ Could not generate 10% invoice:`,
          {
            projectId: projectId,
            netSystemCost: netSystemCost,
            hasOpportunity: !!opportunity,
            hasQuickQuote: !!opportunity?.quickQuoteGenerated,
          }
        );
      }
    } catch (stripeError) {
      console.error(
        `[FinalContractSigned] ❌ Error generating Stripe invoice:`,
        {
          projectId: projectId,
          error: stripeError,
          message:
            stripeError instanceof Error
              ? stripeError.message
              : "Unknown error",
        }
      );
      // Don't fail the entire request if Stripe fails
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating final contract signed status:", error);
    return NextResponse.json(
      { error: "Failed to update final contract signed status" },
      { status: 500 }
    );
  }
}
