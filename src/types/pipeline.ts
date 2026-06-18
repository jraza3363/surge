export type PipelineStage = 
  | 'New'
  | 'Mentor Assigned'
  | 'Project Review'
  | 'Quick Quote'
  | 'Client Review'
  | 'Closed';

export interface PipelineProject {
  id: string;
  name: string;
  stage: PipelineStage;
  state: string;
  utility: string;
  annualUsage: number;
  industry: string;
  mentorId?: string;
  sellerId: string;
  clientId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PipelineTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assignedTo: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewQualificationData {
  needsAdditionalInfo: boolean;
  additionalInfoNeeded?: string;
}

export interface ReviewTaskUpdate {
  projectId: string;
  needsAdditionalInfo: boolean;
  additionalInfoNeeded?: string;
} 