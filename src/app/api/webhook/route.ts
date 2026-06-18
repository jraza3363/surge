import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import AllocatingPartners from "@/model/task/allocating-partner";
import { connectDB } from "@/lib/mongodb";
import FinalContract from "@/model/task/final-contract";
import Opportunity from "@/model/task/oppurtunity";

export async function POST(req: Request) {
  // Try to parse as Stripe first (for backward compatibility)
  const bodyText = await req.text();
  let isStripe = false;
  let event;
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (signature) {
    try {
      event = stripe.webhooks.constructEvent(
        bodyText,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
      isStripe = true;
    } catch (error) {
      // Not a valid Stripe event, continue to try DocuSeal
    }
  }

  if (isStripe && event) {
    console.log("Stripe Webhook received:", event.type);
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object;
        console.log("Payment successful:", session);
        break;
    }
    return NextResponse.json({ received: true });
  }

  // Try to parse as DocuSeal webhook
  let docusealPayload;
  try {
    docusealPayload = JSON.parse(bodyText);
  } catch (e) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Example DocuSeal event: { event: 'submission.completed', projectId: '...' }
  if (docusealPayload.event === 'submission.completed' && docusealPayload.projectId) {
    await connectDB();
    // 1. Mark contractAgreementSigned as true
    const contractResult = await FinalContract.findOneAndUpdate(
      { projectId: docusealPayload.projectId },
      { $set: { contractAgreementSigned: true } },
      { new: true }
    );
    // 2. Send Stripe invoice for 10% of netSystemCost
    const opportunity = await Opportunity.findOne({ projectId: docusealPayload.projectId });
    const netSystemCost = opportunity?.quickQuoteGenerated?.netSystemCost;
    if (netSystemCost && opportunity) {
      const clientEmail = opportunity.productDetails?.contactEmail || opportunity.productDetails?.clientEmail;
      const clientName = opportunity.productDetails?.clientName || "Client";
      const customer = await stripe.customers.create({
        email: clientEmail,
        name: clientName
      });
      const invoice = await stripe.invoices.create({
        customer: customer.id,
        collection_method: "send_invoice",
        days_until_due: 0,
        metadata: { projectId: docusealPayload.projectId, type: "final_contract_10_percent" }
      });
      await stripe.invoiceItems.create({
        customer: customer.id,
        invoice: invoice.id,
        amount: Math.round(netSystemCost * 0.1 * 100), // Stripe expects cents
        currency: "usd",
        description: "10% Payment for Final Contract"
      });
      await stripe.invoices.finalizeInvoice(invoice.id);
      await stripe.invoices.sendInvoice(invoice.id);
      console.log(`[DocuSeal] Sent 10% invoice for projectId: ${docusealPayload.projectId}`);
    } else {
      console.error(`[DocuSeal] Could not send 10% invoice: netSystemCost missing for projectId: ${docusealPayload.projectId}`);
    }
    console.log(`[DocuSeal] All signatures complete for projectId: ${docusealPayload.projectId}`);
    return NextResponse.json({ success: true, updated: !!contractResult });
  }

  return NextResponse.json({ received: true, note: "No matching handler for this webhook event." });
}
