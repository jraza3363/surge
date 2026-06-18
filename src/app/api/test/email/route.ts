import { NextResponse } from 'next/server';
import { EmailService } from '@/services/email.service';
import { auth } from '@clerk/nextjs/server';

export async function POST(request: Request) {
  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, data } = body;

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
          projectId: data.projectId
        });
        break;

      case 'seller_mentor_accepted':
        await EmailService.sendSellerMentorAccepted({
          sellerEmail: data.sellerEmail,
          sellerName: data.sellerName,
          mentorName: data.mentorName,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'stage_change':
        await EmailService.sendStageChangeNotification({
          projectName: data.projectName,
          newStage: data.newStage,
          projectId: data.projectId
        });
        break;

      case 'quick_quote_ready':
        await EmailService.sendQuickQuoteReady({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          sellerName: data.sellerName,
          mentorName: data.mentorName,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'client_review_scheduling':
        await EmailService.sendClientReviewScheduling({
          clientEmail: data.clientEmail,
          clientName: data.clientName,
          sellerName: data.sellerName,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'additional_info_request':
        await EmailService.sendAdditionalInfoRequest({
          sellerEmail: data.sellerEmail,
          sellerName: data.sellerName,
          projectName: data.projectName,
          additionalInfo: data.additionalInfo,
          projectId: data.projectId
        });
        break;

      case 'new_proposal_request':
        await EmailService.sendNewProposalRequest({
          teamEmail: data.teamEmail,
          sellerName: data.sellerName,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'epc_invitation':
        await EmailService.sendEpcInvitation({
          epcEmail: data.epcEmail,
          epcName: data.epcName,
          projectName: data.projectName,
          city: data.city,
          state: data.state,
          industry: data.industry,
          scope: data.scope,
          systemSize: data.systemSize,
          projectId: data.projectId
        });
        break;

      case 'adjustments_needed':
        await EmailService.sendAdjustmentsNeeded({
          teamEmail: data.teamEmail,
          sellerName: data.sellerName,
          clientName: data.clientName,
          projectName: data.projectName,
          adjustments: data.adjustments,
          projectId: data.projectId
        });
        break;

      case 'build_partner_signed':
        await EmailService.sendBuildPartnerSigned({
          teamEmail: data.teamEmail,
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'site_visit_adjustments':
        await EmailService.sendSiteVisitAdjustments({
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          adjustments: data.adjustments,
          projectId: data.projectId
        });
        break;

      case 'commission_m1':
        await EmailService.sendCommissionM1({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          sellerName: data.sellerName,
          mentorName: data.mentorName,
          projectName: data.projectName,
          projectContactName: data.projectContactName,
          sellerCommission: data.sellerCommission,
          mentorCommission: data.mentorCommission,
          projectId: data.projectId
        });
        break;

      case 'equipment_shipped':
        await EmailService.sendEquipmentShipped({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'equipment_landed':
        await EmailService.sendEquipmentLanded({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'installation_started':
        await EmailService.sendInstallationStarted({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'installation_completed':
        await EmailService.sendInstallationCompleted({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          projectContactName: data.projectContactName,
          netSystemCost: data.netSystemCost,
          projectId: data.projectId
        });
        break;

      case 'commission_m2':
        await EmailService.sendCommissionM2({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          sellerName: data.sellerName,
          mentorName: data.mentorName,
          projectName: data.projectName,
          projectContactName: data.projectContactName,
          sellerCommission: data.sellerCommission,
          mentorCommission: data.mentorCommission,
          projectId: data.projectId
        });
        break;

      case 'inspection_scheduled':
        await EmailService.sendInspectionScheduled({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'inspection_completed':
        await EmailService.sendInspectionCompleted({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          projectContactName: data.projectContactName,
          netSystemCost: data.netSystemCost,
          projectId: data.projectId
        });
        break;

      case 'final_invoice_paid':
        await EmailService.sendFinalInvoicePaid({
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          projectId: data.projectId
        });
        break;

      case 'system_switched_on':
        await EmailService.sendSystemSwitchedOn({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          teamEmail: data.teamEmail,
          projectName: data.projectName,
          systemSize: data.systemSize,
          projectId: data.projectId
        });
        break;

      case 'project_completed':
        await EmailService.sendProjectCompleted({
          sellerEmail: data.sellerEmail,
          mentorEmail: data.mentorEmail,
          projectName: data.projectName,
          systemSize: data.systemSize,
          projectId: data.projectId
        });
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid email type' },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending test email:', error);
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    );
  }
} 