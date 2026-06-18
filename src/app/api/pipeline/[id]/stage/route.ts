import { NextResponse } from 'next/server';
import { EmailService } from '@/services/email.service';
import { pipelineService } from '@/services/pipeline.service';
import { PipelineStage } from '@/types/pipeline';
import { checkUserRestrictions } from "@/lib/permissions/api-guards";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    // Check user restrictions
    const restrictionCheck = await checkUserRestrictions();
    if (!restrictionCheck.success) {
      return restrictionCheck.response!;
    }
    
    // Block seller/mentor from changing stages
    if (restrictionCheck.isRestricted) {
      return NextResponse.json({ error: `Forbidden for ${restrictionCheck.userType}` }, { status: 403 });
    }
    
    const { stage, sellerEmail, sellerName, mentorEmail, mentorName, clientEmail, clientName } = await request.json();
    
    // Update project stage
    const project = await pipelineService.updateStage(id, stage as PipelineStage);
    
    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // Send stage change notification
    await EmailService.sendStageChangeNotification({
      projectName: project.name,
      newStage: stage,
      projectId: id
    });

    // Send additional notifications based on stage
    switch (stage) {
      case 'Quick Quote':
        if (sellerEmail && mentorEmail && sellerName && mentorName) {
          await EmailService.sendQuickQuoteReady({
            sellerEmail,
            mentorEmail,
            sellerName,
            mentorName,
            projectName: project.name,
            projectId: id
          });
        }
        break;

      case 'Client Review':
        if (clientEmail && clientName && sellerName) {
          await EmailService.sendClientReviewScheduling({
            clientEmail,
            clientName,
            sellerName,
            projectName: project.name,
            projectId: id
          });
        }
        break;
    }

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error('Error updating project stage:', error);
    return NextResponse.json(
      { error: 'Failed to update project stage' },
      { status: 500 }
    );
  }
} 