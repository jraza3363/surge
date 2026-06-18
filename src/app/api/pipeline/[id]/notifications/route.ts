import { NextResponse } from 'next/server';
import { EmailService } from '@/services/email.service';
import { pipelineService } from '@/services/pipeline.service';
import { getDb } from '@/lib/db';
import Lead from '@/model/task/lead';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await getDb();
    const { type, data } = await request.json();
    const { id } = await context.params;
    console.log('Received request:', { id, type, data });
    
    // Get project details directly from Lead model
    const project = await Lead.findOne({ projectId: id });
    console.log('Found project:', project);
    
    if (!project) {
      console.log('Project not found with ID:', id);
      console.log('Attempting to find by productID...');
      const productProject = await Lead.findOne({ 'projectId': id });
      console.log('Found by productID:', productProject);
      
      if (!productProject) {
        return NextResponse.json(
          { error: 'Project not found' },
          { status: 404 }
        );
      }
    }

    // Get project details from products for email data
    const productDetails = await pipelineService.getProject(id);

    // Handle different notification types
    switch (type) {
      case 'mentor_invitation':
        await EmailService.sendMentorInvitation({
          mentorEmail: data.mentorEmail,
          mentorName: data.mentorName,
          sellerName: data.sellerName,
          projectName: data.projectName,
          state: data.state,
          annualUsage: data.annualUsage,
          industry: data.industry,
          projectId: id
        });
        break;

      case 'mentor_accepted':
        await EmailService.sendSellerMentorAccepted({
          sellerEmail: data.sellerEmail,
          sellerName: data.sellerName,
          mentorName: data.mentorName,
          projectName: productDetails?.name || data.projectName,
          projectId: id
        });
        break;

      case 'additional_info_request':
        await EmailService.sendAdditionalInfoRequest({
          sellerEmail: data.sellerEmail,
          sellerName: data.sellerName,
          projectName: productDetails?.name || data.projectName,
          additionalInfo: data.additionalInfo,
          projectId: id
        });
        break;

      case 'new_proposal_request':
        await EmailService.sendNewProposalRequest({
          teamEmail: data.teamEmail,
          sellerName: data.sellerName,
          projectName: productDetails?.name || data.projectName,
          projectId: id
        });
        break;

      case 'quick_quote_ready':
        await EmailService.sendQuickQuoteReady({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          sellerName: data.sellerName,
          mentorName: data.mentorName,
          projectName: productDetails?.name || data.projectName,
          projectId: id
        });
        break;

      case 'epc_invitation':
        await EmailService.sendEpcInvitation({
          epcEmail: data.epcEmail,
          epcName: data.epcName,
          projectName: productDetails?.name || data.projectName,
          city: data.city || 'N/A',
          state: data.state,
          industry: data.industry,
          scope: data.scope,
          systemSize: data.systemSize,
          projectId: id
        });
        break;

      case 'client_review_scheduling':
        await EmailService.sendClientReviewScheduling({
          clientEmail: data.clientEmail,
          clientName: data.clientName,
          sellerName: data.sellerName,
          projectName: productDetails?.name || data.projectName,
          projectId: id
        });
        break;

      case 'adjustments_needed':
        await EmailService.sendAdjustmentsNeeded({
          teamEmail: data.teamEmail,
          sellerName: data.sellerName,
          clientName: data.clientName,
          projectName: productDetails?.name || data.projectName,
          adjustments: data.adjustments,
          projectId: id
        });
        break;

      case 'build_partner_signed':
        await EmailService.sendBuildPartnerSigned({
          teamEmail: data.teamEmail,
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          projectName: productDetails?.name || data.projectName,
          projectId: id
        });
        break;

      case 'site_visit_adjustments':
        await EmailService.sendSiteVisitAdjustments({
          teamEmail: data.teamEmail,
          projectName: productDetails?.name || data.projectName,
          adjustments: data.adjustments,
          projectId: id
        });
        break;

      case 'commission_m1':
        await EmailService.sendCommissionM1({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          sellerName: data.sellerName,
          mentorName: data.mentorName,
          projectName: productDetails?.name || data.projectName,
          projectContactName: data.clientName,
          sellerCommission: data.commissionAmount,
          mentorCommission: data.mentorCommission,
          projectId: id
        });
        break;

      case 'installation_started':
        await EmailService.sendInstallationStarted({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: productDetails?.name || data.projectName,
          projectId: id
        });
        break;

      case 'system_switched_on':
        await EmailService.sendSystemSwitchedOn({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: productDetails?.name || data.projectName,
          systemSize: data.systemSize,
          projectId: id
        });
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid notification type' },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending notification:', error);
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 }
    );
  }
} 