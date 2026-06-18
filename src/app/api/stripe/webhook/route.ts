import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { connectDB } from '@/lib/mongodb';
import User from '@/model/user';
import FinalProposalStatus from '@/model/task/proposal';
import FinalProposalDoc from '@/model/task/final-proposal';
import FinalContract from '@/model/task/final-contract';
import EngineeringPermitting from '@/model/task/engineering-permitting';
import { revalidatePath } from 'next/cache';

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-02-24.acacia', // Use the latest API version
});

// Webhook secret for verifying the event
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature') || '';

    let event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, endpointSecret);
    } catch (err: any) {
      console.error(`Webhook signature verification failed: ${err.message}`);
      return NextResponse.json(
        { error: `Webhook signature verification failed` },
        { status: 400 }
      );
    }

    // Handle the event
    console.log('[Stripe Webhook] Received event type:', (event as any)?.type);
    switch (event.type) {
      case 'account.updated':
        const account = event.data.object as Stripe.Account;
        
        // Check if the account is now fully onboarded
        if (account.details_submitted) {
          await connectDB();
          
          // Find the user with this Stripe account ID and update their status
          await User.findOneAndUpdate(
            { stripeAccountId: account.id },
            { 
              $set: { 
                'stripeAccountStatus': 'active',
                'stripeAccountDetailsSubmitted': true
              } 
            }
          );
          
          console.log(`User with Stripe account ${account.id} has completed onboarding`);
        }
        break;
      case 'invoice.paid':
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('[Stripe Webhook] Invoice event:', {
          id: invoice.id,
          status: invoice.status,
          paid: invoice.paid,
          metadata: invoice.metadata,
          customer: invoice.customer,
        });
        const projectId = (invoice.metadata && invoice.metadata.projectId) || '';
        const invoiceType = (invoice.metadata && invoice.metadata.type) || '';
        
        if (projectId) {
          await connectDB();
          
          // Handle different invoice types
          if (invoiceType === 'final_contract_10_percent') {
            // Handle 10% Final Contract payment
            const res = await FinalContract.updateOne(
              { projectId },
              { $set: { tenPercentPaid: true } },
              { upsert: true }
            );
            console.log('[Stripe Webhook] FinalContract 10% paid update result:', res);
          } else if (invoiceType === 'permit_50_percent') {
            // Handle 50% Permit payment - REMOVED AUTOMATION
            const res = await EngineeringPermitting.updateOne(
              { projectId },
              { $set: { isFiftyPerPaid: true } }, // Removed commissionMOne: true
              { upsert: true }
            );
            console.log('[Stripe Webhook] EngineeringPermitting 50% paid update result:', res);
            
            // M1 Commission is now MANUAL - no automation
            console.log('[Stripe Webhook] M1 Commission will be handled manually by user');
          } else if (invoiceType === 'installation_35_percent') {
            // Handle 35% Installation payment - REMOVED AUTOMATION
            const Installation = require('@/model/task/installation').default;
            const res = await Installation.updateOne(
              { projectId },
              { $set: { thirtyFivePercentPaid: true } }, // Removed commissionMTwo: true
              { upsert: true }
            );
            console.log('[Stripe Webhook] Installation 35% paid update result:', res);
            
            // M2 Commission is now MANUAL - no automation
            console.log('[Stripe Webhook] M2 Commission will be handled manually by user');
          } else if (invoiceType === 'pto_5_percent') {
            // Handle 5% PTO payment
            const PTO = require('@/model/task/pto').default;
            const res = await PTO.updateOne(
              { projectId },
              { $set: { fivePercentPaid: true } },
              { upsert: true }
            );
            console.log('[Stripe Webhook] PTO 5% paid update result:', res);
            
            // Send Email [38] to team
            await handlePTOFivePercentPaid(projectId);
          } else {
            // Handle Deposit Paid for Final Proposal stage (legacy)
            let res1: any = null;
            try {
              res1 = await FinalProposalStatus.updateOne(
                { projectId },
                { $set: { depositPaid: { completed: true } } },
                { upsert: true }
              );
            } catch (err1) {
              console.warn('[Stripe Webhook] depositPaid object update failed, retrying as boolean', err1);
              try {
                res1 = await FinalProposalStatus.updateOne(
                  { projectId },
                  { $set: { depositPaid: true } },
                  { upsert: true }
                );
              } catch (err2) {
                console.error('[Stripe Webhook] depositPaid boolean fallback failed', err2);
              }
            }
            // Mirror to legacy summary doc (boolean field)
            const res2 = await FinalProposalDoc.findOneAndUpdate(
              { projectId },
              { $set: { depositPaid: true } },
              { upsert: true, new: true }
            );
            console.log('[Stripe Webhook] DB updates for projectId', projectId, { res1, res2 });
          }
          
          try { revalidatePath(`/pipeline/${projectId}`); } catch (_) {}
        } else {
          console.warn('[Stripe Webhook] Missing projectId in invoice.metadata');
        }
        break;
      }
      // Add more event types as needed
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error handling Stripe webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}

// Handle M1 Commission payments and notifications
async function handleM1Commission(projectId: string) {
  try {
    console.log(`[M1 Commission] Processing commissions for projectId: ${projectId}`);
    
    // Get project details
    const Opportunity = require('@/model/task/oppurtunity').default;
    const Lead = require('@/model/task/lead').default;
    const Detail = require('@/model/details').default;
    const Product = require('@/model/product/product').Product;
    const User = require('@/model/user').default;
    
    const opportunity = await Opportunity.findOne({ projectId });
    const lead = await Lead.findOne({ projectId });
    const details = await Detail.findOne({ productID: projectId });
    const product = await Product.findOne({ productID: projectId });
    
    // Get seller details from product and user
    let sellerEmail = '';
    let sellerName = 'Seller';
    if (product?.userId) {
      const seller = await User.findById(product.userId);
      sellerEmail = seller?.email || '';
      sellerName = seller?.firstName ? `${seller.firstName} ${seller.lastName || ''}`.trim() : 'Seller';
    }
    
    if (!opportunity?.quickQuoteGenerated) {
      console.error(`[M1 Commission] No quick quote found for projectId: ${projectId}`);
      return;
    }
    
    const quickQuote = opportunity.quickQuoteGenerated;
    const sellerCommission = quickQuote.sellerCommission || 0;
    const mentorCommission = quickQuote.mentorCommission || 0;
    
    // Calculate 20% of commissions
    const sellerM1Amount = Math.round(sellerCommission * 0.2 * 100); // Convert to cents
    const mentorM1Amount = Math.round(mentorCommission * 0.2 * 100); // Convert to cents
    
    console.log(`[M1 Commission] Commission amounts:`, {
      sellerCommission: sellerCommission,
      mentorCommission: mentorCommission,
      sellerM1Amount: sellerM1Amount,
      mentorM1Amount: mentorM1Amount
    });
    
    // Get contact details
    const clientName = details?.contactDetails?.contact?.name || 'Client';
    const projectName = details?.contactDetails?.companyName || 'Project';
    const mentorName = lead?.mentor?.mentorName || 'Mentor';
    const mentorEmail = lead?.mentor?.mentorId || '';
    
    console.log(`[M1 Commission] Contact details:`, {
      clientName,
      projectName,
      sellerName,
      mentorName,
      sellerEmail,
      mentorEmail
    });
    
    // TODO: Send actual Stripe transfers to connected accounts
    // This would require seller and mentor Stripe account IDs
    console.log(`[M1 Commission] Would send Stripe transfers:`, {
      sellerAmount: sellerM1Amount,
      mentorAmount: mentorM1Amount
    });
    
    // Send notification emails using SendGrid directly
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');
    
    const SENDER_EMAIL = 'team@usesurge.com';
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://app.usesurge.com';
    
    // Email 28a - Seller notification
    if (sellerEmail) {
      const sellerMsg = {
        to: sellerEmail,
        from: SENDER_EMAIL,
        subject: `[${projectName}] paid, your M1 commission is on the way!`,
        html: `
          <h2>Great news!</h2>
          <p>Hi ${sellerName},</p>
          <p>${clientName} from ${projectName} has paid their invoice. We've initiated your M1 commission of $${(sellerM1Amount / 100).toLocaleString()}.</p>
          <p>You should see it in your Stripe account shortly.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${APP_URL}/pipeline/${projectId}" style="background: #E3FF00; color: #000000; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: 500;">View Project</a>
          </div>
          <p>Cheers,<br>Team Surge</p>
        `
      };
      await sgMail.send(sellerMsg);
      console.log(`[M1 Commission] Seller notification sent to: ${sellerEmail}`);
    }
    
    // Email 28b - Mentor notification
    if (mentorEmail) {
      const mentorMsg = {
        to: mentorEmail,
        from: SENDER_EMAIL,
        subject: `[${projectName}] paid, your M1 commission is on the way!`,
        html: `
          <h2>Great news!</h2>
          <p>Hi ${mentorName},</p>
          <p>${clientName} from ${projectName} has paid their invoice. We've initiated your M1 commission of $${(mentorM1Amount / 100).toLocaleString()}.</p>
          <p>You should see it in your Stripe account shortly.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${APP_URL}/pipeline/${projectId}" style="background: #E3FF00; color: #000000; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: 500;">View Project</a>
          </div>
          <p>Cheers,<br>Team Surge</p>
        `
      };
      await sgMail.send(mentorMsg);
      console.log(`[M1 Commission] Mentor notification sent to: ${mentorEmail}`);
    }
    
    // Email 28c - Team notification
    const teamEmail = 'projects@usesurge.com';
    const teamMsg = {
      to: teamEmail,
      from: SENDER_EMAIL,
      subject: `[${projectName}] paid, commissions have been sent`,
      html: `
        <h2>Great news!</h2>
        <p>Hey team,</p>
        <p>${clientName} from ${projectName} has paid their invoice. We've initiated M1 milestone payments to ${sellerName} ($${(sellerM1Amount / 100).toLocaleString()}) and ${mentorName} ($${(mentorM1Amount / 100).toLocaleString()}) via Stripe.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${APP_URL}/pipeline/${projectId}" style="background: #E3FF00; color: #000000; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: 500;">View Project</a>
        </div>
        <p>Cheers,<br>Team Surge</p>
      `
    };
    await sgMail.send(teamMsg);
    console.log(`[M1 Commission] Team notification sent to: ${teamEmail}`);
    
    console.log(`[M1 Commission] ✅ M1 commission process completed for projectId: ${projectId}`);
    
  } catch (error) {
    console.error(`[M1 Commission] Error processing M1 commission:`, error);
  }
}

// Handle PTO 5% payment and Email [38] notification
async function handlePTOFivePercentPaid(projectId: string) {
  try {
    console.log(`[PTO 5% Payment] Processing 5% payment for projectId: ${projectId}`);
    
    // Get project details
    const Detail = require('@/model/details').default;
    const Product = require('@/model/product/product').Product;
    
    await connectDB(); // Ensure DB connection for models
    const details = await Detail.findOne({ productID: projectId });
    const product = await Product.findOne({ productID: projectId });
    
    // Get contact details
    const clientName = details?.contactDetails?.contact?.name || 'Client';
    const projectName = details?.contactDetails?.companyName || 'Project';
    
    console.log(`[PTO 5% Payment] Contact details:`, {
      clientName,
      projectName
    });
    
    // Send Email [38] to team using SendGrid directly
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');
    
    const SENDER_EMAIL = 'team@usesurge.com';
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://app.usesurge.com';
    
    // Email 38 - Team notification
    const teamEmail = 'projects@usesurge.com';
    const teamMsg = {
      to: teamEmail,
      from: SENDER_EMAIL,
      subject: `[${projectName}] final payment received!`,
      html: `
        <h2>Final payment received!</h2>
        <p>Hey team,</p>
        <p>${clientName} from ${projectName} has paid their final 5% invoice. The project is now fully paid!</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${APP_URL}/pipeline/${projectId}" style="background: #E3FF00; color: #000000; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: 500;">View Project</a>
        </div>
        <p>Cheers,<br>Team Surge</p>
      `
    };
    await sgMail.send(teamMsg);
    console.log(`[PTO 5% Payment] Team notification sent to: ${teamEmail}`);
    
    console.log(`[PTO 5% Payment] ✅ PTO 5% payment process completed for projectId: ${projectId}`);
    
  } catch (error) {
    console.error(`[PTO 5% Payment] Error processing 5% payment:`, error);
  }
}

// Handle M2 Commission payments and notifications (80% of commissions)
async function handleM2Commission(projectId: string) {
  try {
    console.log(`[M2 Commission] Processing commissions for projectId: ${projectId}`);
    
    // Get project details
    const Opportunity = require('@/model/task/oppurtunity').default;
    const Lead = require('@/model/task/lead').default;
    const Detail = require('@/model/details').default;
    const Product = require('@/model/product/product').Product;
    const User = require('@/model/user').default;
    
    const opportunity = await Opportunity.findOne({ projectId });
    const lead = await Lead.findOne({ projectId });
    const details = await Detail.findOne({ productID: projectId });
    const product = await Product.findOne({ productID: projectId });
    
    // Get seller details from product and user
    let sellerEmail = '';
    let sellerName = 'Seller';
    if (product?.userId) {
      const seller = await User.findById(product.userId);
      sellerEmail = seller?.email || '';
      sellerName = seller?.firstName ? `${seller.firstName} ${seller.lastName || ''}`.trim() : 'Seller';
    }
    
    // Get mentor details from lead
    const mentorEmail = lead?.mentor?.mentorId || '';
    const mentorName = lead?.mentor?.mentorName || 'Mentor';
    
    if (!opportunity?.quickQuoteGenerated) {
      console.error(`[M2 Commission] No quick quote found for projectId: ${projectId}`);
      return;
    }
    
    const quickQuote = opportunity.quickQuoteGenerated;
    const sellerCommission = quickQuote.sellerCommission || 0;
    const mentorCommission = quickQuote.mentorCommission || 0;
    
    // Calculate 80% of commissions (M2 = 80% of total)
    const sellerM2Amount = Math.round(sellerCommission * 0.8 * 100); // Convert to cents
    const mentorM2Amount = Math.round(mentorCommission * 0.8 * 100); // Convert to cents
    
    console.log(`[M2 Commission] Commission amounts:`, {
      sellerCommission: sellerCommission,
      mentorCommission: mentorCommission,
      sellerM2Amount: sellerM2Amount,
      mentorM2Amount: mentorM2Amount
    });
    
    // Get contact details
    const clientName = details?.contactDetails?.contact?.name || 'Client';
    const projectName = details?.contactDetails?.companyName || 'Project';
    
    console.log(`[M2 Commission] Contact details:`, {
      clientName,
      projectName,
      sellerName,
      mentorName,
      sellerEmail,
      mentorEmail
    });
    
    // TODO: Send actual Stripe transfers to connected accounts
    console.log(`[M2 Commission] Would send Stripe transfers:`, {
      sellerAmount: sellerM2Amount,
      mentorAmount: mentorM2Amount
    });
    
    // Send notification emails using SendGrid directly
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');
    
    const SENDER_EMAIL = 'team@usesurge.com';
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://app.usesurge.com';
    
    // Email 35a - Seller notification
    if (sellerEmail) {
      const sellerMsg = {
        to: sellerEmail,
        from: SENDER_EMAIL,
        subject: `[${projectName}] M2 commission payment sent!`,
        html: `
          <h2>Great news!</h2>
          <p>Hi ${sellerName},</p>
          <p>Your M2 commission payment of $${(sellerM2Amount / 100).toLocaleString()} has been sent to your Stripe account for ${projectName}.</p>
          <p>You should see it in your Stripe dashboard shortly.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${APP_URL}/pipeline/${projectId}" style="background: #E3FF00; color: #000000; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: 500;">View Project</a>
          </div>
          <p>Cheers,<br>Team Surge</p>
        `
      };
      await sgMail.send(sellerMsg);
      console.log(`[M2 Commission] Seller notification sent to: ${sellerEmail}`);
    }
    
    // Email 35b - Mentor notification
    if (mentorEmail) {
      const mentorMsg = {
        to: mentorEmail,
        from: SENDER_EMAIL,
        subject: `[${projectName}] M2 commission payment sent!`,
        html: `
          <h2>Great news!</h2>
          <p>Hi ${mentorName},</p>
          <p>Your M2 commission payment of $${(mentorM2Amount / 100).toLocaleString()} has been sent to your Stripe account for ${projectName}.</p>
          <p>You should see it in your Stripe dashboard shortly.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${APP_URL}/pipeline/${projectId}" style="background: #E3FF00; color: #000000; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: 500;">View Project</a>
          </div>
          <p>Cheers,<br>Team Surge</p>
        `
      };
      await sgMail.send(mentorMsg);
      console.log(`[M2 Commission] Mentor notification sent to: ${mentorEmail}`);
    }
    
    // Email 35c - Team notification
    const teamEmail = 'projects@usesurge.com';
    const teamMsg = {
      to: teamEmail,
      from: SENDER_EMAIL,
      subject: `[${projectName}] M2 commission payments sent`,
      html: `
        <h2>Commission payments sent!</h2>
        <p>Hey team,</p>
        <p>M2 commission payments have been sent for ${projectName}:</p>
        <ul>
          <li><strong>${sellerName}:</strong> $${(sellerM2Amount / 100).toLocaleString()}</li>
          <li><strong>${mentorName}:</strong> $${(mentorM2Amount / 100).toLocaleString()}</li>
        </ul>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${APP_URL}/pipeline/${projectId}" style="background: #E3FF00; color: #000000; padding: 12px 24px; text-decoration: none; border-radius: 999px; font-weight: 500;">View Project</a>
        </div>
        <p>Cheers,<br>Team Surge</p>
      `
    };
    await sgMail.send(teamMsg);
    console.log(`[M2 Commission] Team notification sent to: ${teamEmail}`);
    
    console.log(`[M2 Commission] ✅ M2 commission process completed for projectId: ${projectId}`);
    
  } catch (error) {
    console.error(`[M2 Commission] Error processing M2 commission:`, error);
  }
} 