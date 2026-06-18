import { PipelineProject } from '@/types/pipeline';
import Lead from '@/model/task/lead';
import { getDb } from '@/lib/db';

export class PipelineService {
  // Get project by ID
  async getProject(id: string): Promise<any> {
    await getDb();
    const project = await Lead.findOne({ projectId: id });
    return project;
  }

  // Update project
  async updateProject(id: string, updates: Partial<any>): Promise<any> {
    await getDb();
    const project = await Lead.findOneAndUpdate(
      { projectId: id },
      { $set: updates },
      { new: true }
    );
    return project;
  }

  // Assign mentor to project
  async assignMentor(projectId: string, mentorId: string): Promise<any> {
    await getDb();
    const project = await Lead.findOneAndUpdate(
      { projectId },
      {
        $set: {
          'mentor.mentorId': mentorId,
          'mentor.dateSelected': new Date(),
          'mentor.completed': true,
          status: 'in_progress'
        }
      },
      { new: true }
    );
    return project;
  }

  // Update project stage
  async updateStage(projectId: string, stage: string): Promise<any> {
    await getDb();
    const project = await Lead.findOneAndUpdate(
      { projectId },
      { $set: { status: stage } },
      { new: true }
    );
    return project;
  }
}

export const pipelineService = new PipelineService(); 