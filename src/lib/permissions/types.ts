import { UserRole } from "@/model/interface";

// Pipeline stages that can be accessed
export type PipelineStage =
  | "allocating_partners"
  | "site_assessment"
  | "final_contract"
  | "engineering_permitting"
  | "installation"
  | "pto"
  | "draft"
  | "lead"
  | "quick_quote";

// Features/views that can be accessed
export type FeatureSet =
  | "dashboard"
  | "pipeline"
  | "inbox"
  | "marketing"
  | "earnings"
  | "team"
  | "calendar"
  | "map"
  | "university"
  | "support"
  | "settings";

// Subtasks that can be performed
export type SubTask =
  // Draft stage tasks
  | "fill_project_creation"
  // Lead stage tasks
  | "select_mentor"
  | "submit_additional_info"
  // Quick Quote tasks
  | "seller_review"
  | "schedule_client_review"
  | "complete_client_review"
  // Site Assessment tasks
  | "schedule_site_visit"
  | "complete_site_visit"
  | "complete_adjustments"
  // Engineering & Permitting tasks
  | "complete_ep_package"
  | "approve_permit"
  // Installation tasks
  | "land_equipment"
  | "start_installation"
  | "complete_installation"
  // PTO tasks
  | "schedule_inspection"
  | "complete_inspection"
  | "switch_on_system";

// Interface for role permissions
export interface RolePermissions {
  allowedPipelineStages: PipelineStage[];
  allowedFeatures: FeatureSet[];
  allowedSubtasks: SubTask[];
  canSeeAllProjects: boolean;
}

// Type for the complete permissions configuration
export type PermissionsConfig = {
  [key in UserRole]: RolePermissions;
};
