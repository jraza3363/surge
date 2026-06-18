import { NextResponse } from 'next/server';
import { EmailService } from '@/services/email.service';
import { pipelineService } from '@/services/pipeline.service';
import { connectDB } from "@/lib/mongodb";
import ProposalDetails from "@/model/task/proposal";
import FinalProposal from "@/model/task/proposal";
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  try {
    const event = await request.json();
    
    switch (event.type) {
      case 'submission.completed': {
        await connectDB();
        
        const submission = event.data;
        const projectId = event.data.metadata.projectId;
        const documentType = event.data.metadata.documentType;
        
        if (!projectId) {
          return NextResponse.json(
            { error: 'No project ID in submission metadata' },
            { status: 400 }
          );
        }

        // Update docusealLOISignedDate and auto-check finalProposalSigned if LOI signed
        if (documentType === 'final_proposal') {
          await ProposalDetails.findOneAndUpdate(
            { projectId },
            {
              $set: {
                docusealLOISignedDate: new Date(),
                'finalProposalSigned.completed': true
              }
            }
          );
          await pipelineService.updateStage(projectId, 'Final Proposal Sent');
        } else if (documentType === 'construction_agreement') {
          // Update both pipeline stage and final proposal signed status
          await Promise.all([
            pipelineService.updateStage(projectId, 'Construction Agreement Signed'),
            FinalProposal.updateOne(
              { projectId },
              { 
                $set: { 
                  'finalProposalSigned.completed': true,
                  'docusealLOISignedDate': new Date()
                }
              },
              { upsert: true }
            )
          ]);
        } else if (documentType === 'service_contract') {
          await pipelineService.updateStage(projectId, 'Build Partner Signed');
        }
        break;
      }

      case 'submission.signed': {
        const projectId = event.data.metadata.projectId;
        const documentType = event.data.metadata.documentType;
        
        if (!projectId) {
          return NextResponse.json(
            { error: 'No project ID in submission metadata' },
            { status: 400 }
          );
        }

        const project = await pipelineService.getProject(projectId);
        if (!project) {
          return NextResponse.json(
            { error: 'Project not found' },
            { status: 404 }
          );
        }

        // Handle different document types
        switch (documentType) {
          case 'construction_agreement':
            // Update final proposal signed status and send notification
            await Promise.all([
              FinalProposal.updateOne(
                { projectId },
                { 
                  $set: { 
                    'finalProposalSigned.completed': true,
                    'docusealLOISignedDate': new Date()
                  }
                },
                { upsert: true }
              ),
              EmailService.sendStageChangeNotification({
                projectName: project.name,
                newStage: 'Construction Agreement Signed',
                projectId
              })
            ]);
            break;

          case 'service_contract':
            // Send notification
            await EmailService.sendStageChangeNotification({
              projectName: project.name,
              newStage: 'Build Partner Signed',
              projectId
            });
            break;

          case 'final_proposal':
            // Send notification
            await EmailService.sendStageChangeNotification({
              projectName: project.name,
              newStage: 'Final Proposal Signed',
              projectId
            });
            // Mark finalProposalSigned as complete in finalproposals
            await FinalProposal.updateOne(
              { projectId },
              { 
                $set: { 
                  'finalProposalSigned.completed': true,
                  'docusealLOISignedDate': new Date()
                }
              },
              { upsert: true }
            );
            // Send notifications to all parties
            await Promise.all([
              // Notify team
              EmailService.sendStageChangeNotification({
                projectName: project.name,
                newStage: 'Final Proposal Signed',
                projectId
              }),
              // Notify seller
              EmailService.sendStageChangeNotification({
                projectName: project.name,
                newStage: 'Final Proposal Signed',
                projectId
              }),
              // Notify mentor
              EmailService.sendStageChangeNotification({
                projectName: project.name,
                newStage: 'Final Proposal Signed',
                projectId
              })
            ]);
            // Revalidate the pipeline page to trigger a refetch
            revalidatePath(`/pipeline/${projectId}`);
            break;
        }
        break;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error processing Docuseal webhook:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
} 