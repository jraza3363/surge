import { UserRole } from "@/model/interface";
import { FeatureSet, PipelineStage, SubTask } from "./types";
import { permissions } from "./config";

/**
 * Check if a user has access to a specific feature
 */
export function canAccessFeature(userRole: UserRole, feature: FeatureSet): boolean {
  return permissions[userRole].allowedFeatures.includes(feature);
}

/**
 * Check if a user has access to a specific pipeline stage
 */
export function canAccessPipelineStage(userRole: UserRole, stage: PipelineStage): boolean {
  return permissions[userRole].allowedPipelineStages.includes(stage);
}

/**
 * Check if a user can perform a specific subtask
 */
export function canPerformSubtask(userRole: UserRole, subtask: SubTask): boolean {
  return permissions[userRole].allowedSubtasks.includes(subtask);
}

/**
 * Check if a user can see all projects
 */
export function canSeeAllProjects(userRole: UserRole): boolean {
  return permissions[userRole].canSeeAllProjects;
}

/**
 * Get all features accessible to a user
 */
export function getAccessibleFeatures(userRole: UserRole): FeatureSet[] {
  return permissions[userRole].allowedFeatures;
}

/**
 * Get all pipeline stages accessible to a user
 */
export function getAccessiblePipelineStages(userRole: UserRole): PipelineStage[] {
  return permissions[userRole].allowedPipelineStages;
}

/**
 * Get all subtasks that can be performed by a user
 */
export function getPerformableSubtasks(userRole: UserRole): SubTask[] {
  return permissions[userRole].allowedSubtasks;
}

/**
 * Check if a user has any access to pipeline functionality
 */
export function hasPipelineAccess(userRole: UserRole): boolean {
  return permissions[userRole].allowedPipelineStages.length > 0;
}

/**
 * Check if user has any subtask permissions
 */
export function hasSubtaskPermissions(userRole: UserRole): boolean {
  return permissions[userRole].allowedSubtasks.length > 0;
} 