import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe } from '@/lib/stripe';
import { connectDB } from '@/lib/mongodb';
import ProposalDetails from '@/model/task/proposal';
import { EmailService } from '@/services/email.service';
import { pipelineService } from '@/services/pipeline.service';
import FinalProposal from '@/model/task/proposal';
import FinalContract from '@/model/task/final-contract';
import type Stripe from 'stripe';
import EngineeringPermitting from '@/model/task/engineering-permitting';
import Opportunity from '@/model/task/oppurtunity';
import { Product } from '@/model/product/product';
import Installation from '@/model/task/installation';

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { success: false, message: 'No signature' },
        { status: 400 }
      );
    }

    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (event.type === 'invoice.paid') {
      await connectDB();
      
      const invoice = event.data.object;
      const metadata = invoice.metadata || {};
      const projectId = metadata.projectId;

      console.log('[Stripe Webhook] invoice.paid event received');
      console.log('[Stripe Webhook] projectId from metadata:', projectId);

      if (!projectId) {
        console.error('[Stripe Webhook] No project ID in invoice metadata');
        return NextResponse.json(
          { error: 'No project ID in invoice metadata' },
          { status: 400 }
        );
      }

      // If this is the 10% final contract invoice, update FinalContract
      if (metadata.type === 'final_contract_10_percent') {
        const updateResult = await FinalContract.updateOne(
          { projectId },
          { $set: { tenPercentPaid: true } },
          { upsert: true }
        );
        console.log('[Stripe Webhook] FinalContract.updateOne (10% paid) result:', updateResult);
      }

      // If this is the 50% permit invoice, update EngineeringPermitting - REMOVED AUTOMATION
      if (metadata.type === 'permit_50_percent') {
        // 1. Mark 50% Paid only - commissionMOne will be set manually
        const engResult = await EngineeringPermitting.findOneAndUpdate(
          { projectId },
          { $set: { isFiftyPerPaid: true } }, // Removed commissionMOne: true
          { upsert: true, new: true }
        );
        
        // M1 Commission is now MANUAL - no automation
        console.log('[Stripe Webhook] 50% Paid for projectId:', projectId);
        console.log('[Stripe Webhook] M1 Commission will be handled manually by user');
      }

      const project = await pipelineService.getProject(projectId);
      if (!project) {
        console.error('[Stripe Webhook] Project not found for projectId:', projectId);
        return NextResponse.json(
          { error: 'Project not found' },
          { status: 404 }
        );
      }

      // Calculate commission amounts based on payment percentage
      const paymentPercentage = parseFloat(metadata.paymentPercentage || '0');
      const totalCommission = parseFloat(metadata.totalCommission || '0');
      
      let sellerCommission = 0;
      let mentorCommission = 0;
      let milestone: 'M1' | 'M2' = 'M1';

      if (paymentPercentage === 20) {
        // First payment (20%)
        sellerCommission = totalCommission * 0.2;
        mentorCommission = totalCommission * 0.2;
        milestone = 'M1';
      } else if (paymentPercentage === 80) {
        // Second payment (80%)
        sellerCommission = totalCommission * 0.8;
        mentorCommission = totalCommission * 0.8;
        milestone = 'M2';
      }

      // Mark depositPaid as complete in finalproposals (flat boolean)
      const updateResult = await FinalProposal.updateOne(
        { projectId },
        { $set: { depositPaid: true } },
        { upsert: true }
      );
      console.log('[Stripe Webhook] FinalProposal.updateOne result:', updateResult);

      // Trigger the 'Equipment Ordered' email (Step 27)
      try {
        const teamEmail = 'projects@usesurge.com';
        const projectName = project.name || 'Project';
        // Assuming project object has location details like city, state, address
        const projectCity = project.address?.city || 'N/A';
        const projectState = project.address?.state || 'N/A';
        const projectAddress = project.address?.street || 'N/A';

        await EmailService.sendEquipmentOrdered({
          teamEmail,
          projectName,
          projectCity,
          projectState,
          projectAddress,
          projectId
        });
        console.log('[Stripe Webhook] \'Equipment Ordered\' email triggered for projectId:', projectId);

        // Mark equipmentOrdered as true in the Installation document
        await Installation.findOneAndUpdate(
          { projectId },
          { $set: { equipmentOrdered: true } },
          { upsert: true, new: true }
        );
        console.log('[Stripe Webhook] Marked equipmentOrdered as true for projectId:', projectId);

      } catch (emailError) {
        console.error('[Stripe Webhook] Failed to trigger \'Equipment Ordered\' email:', emailError);
      }

      // Send notifications to all parties about deposit payment
      await Promise.all([
        EmailService.sendStageChangeNotification({
          projectName: project.name,
          newStage: 'Deposit Paid',
          projectId
        }),
        // Notify seller
        EmailService.sendStageChangeNotification({
          projectName: project.name,
          newStage: 'Deposit Paid',
          projectId
        }),
        // Notify mentor
        EmailService.sendStageChangeNotification({
          projectName: project.name,
          newStage: 'Deposit Paid',
          projectId
        })
      ]);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata || {};
      const projectId = metadata.projectId;
      
      if (!projectId) {
        return NextResponse.json(
          { error: 'No project ID in session metadata' },
          { status: 400 }
        );
      }

      // Handle different payment types
      switch (metadata.paymentType) {
        case 'deposit':
          // Update project stage
          await pipelineService.updateStage(projectId, 'Deposit Paid');
          break;

        case 'construction':
          // Update project stage
          await pipelineService.updateStage(projectId, '10% Paid');
          break;

        case 'installation':
          // Update project stage
          await pipelineService.updateStage(projectId, '50% Paid');
          break;

        case 'final':
          // Update project stage
          await pipelineService.updateStage(projectId, '35% Paid');
          break;

        case 'pto':
          // Update project stage
          await pipelineService.updateStage(projectId, '5% Paid');
          break;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error processing Stripe webhook:', error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
} 