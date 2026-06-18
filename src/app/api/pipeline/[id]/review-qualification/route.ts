import { NextResponse } from 'next/server';
import { EmailService } from '@/services/email.service';
import { pipelineService } from '@/services/pipeline.service';
import { ReviewQualificationData } from '@/types/pipeline';
import Lead from '@/model/task/lead';
import { getDb } from '@/lib/db';
import { auth, currentUser } from '@clerk/nextjs/server';
import User from '@/model/user';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const data: ReviewQualificationData = await request.json();
    const projectId = id;

    await getDb();

    // AuthN + role guard: block sellers and mentors from proceeding Surge Review & Qualification
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const clerkUser = await currentUser();
    const userEmail = clerkUser?.emailAddresses?.[0]?.emailAddress;
    const dbUser = userEmail ? await User.findOne({ email: userEmail }) : null;
    const userType = dbUser?.userType?.toLowerCase();
    if (userType === 'seller' || userType === 'mentor') {
      return NextResponse.json({ error: `Forbidden for ${userType}` }, { status: 403 });
    }

    // Get project details
    const project = await Lead.findOne({ projectId });
    
    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    if (data.needsAdditionalInfo) {
      // Update project status and add subtask
      await Lead.findOneAndUpdate(
        { projectId },
        {
          $set: {
            'tasks.submitAdditionalInfo': {
              required: true,
              completed: false,
              description: data.additionalInfoNeeded || ''
            },
            'tasks.surgeReview.completed': true
          }
        },
        { new: true }
      );

      // Send email to seller
      await EmailService.sendAdditionalInfoRequest({
        sellerEmail: project.seller.email,
        sellerName: project.seller.firstName,
        projectName: project.name,
        additionalInfo: data.additionalInfoNeeded || '',
        projectId
      });

    } else {
      // Mark review task as completed and move to Opportunity stage
      await Lead.findOneAndUpdate(
        { projectId },
        {
          $set: {
            'tasks.surgeReview.completed': true,
            'tasks.submitAdditionalInfo.completed': true,
            status: 'Opportunity'
          }
        },
        { new: true }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating review qualification:', error);
    return NextResponse.json(
      { error: 'Failed to update review qualification' },
      { status: 500 }
    );
  }
} 