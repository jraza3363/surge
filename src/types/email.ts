// Base email data interface
export interface BaseEmailData {
  projectName: string;
  projectId: string;
}

// Email data interfaces for different types
export interface MentorInvitationData extends BaseEmailData {
  mentorEmail: string;
  mentorName: string;
  sellerName: string;
  state: string;
  annualUsage: number;
  industry: string;
}

export interface SellerMentorAcceptedData extends BaseEmailData {
  sellerEmail: string;
  sellerName: string;
  mentorName: string;
}

export interface StageChangeData extends BaseEmailData {
  newStage: string;
}

export interface QuickQuoteReadyData extends BaseEmailData {
  sellerEmail: string;
  mentorEmail: string;
  sellerName: string;
  mentorName: string;
}

export interface ClientReviewSchedulingData extends BaseEmailData {
  clientEmail: string;
  clientName: string;
  sellerName: string;
}

export interface AdditionalInfoRequestData extends BaseEmailData {
  sellerEmail: string;
  sellerName: string;
  additionalInfo: string;
}

export interface NewProposalRequestData extends BaseEmailData {
  teamEmail: string;
  sellerName: string;
}

export interface EpcInvitationData extends BaseEmailData {
  epcEmail: string;
  epcName: string;
  city: string;
  state: string;
  industry: string;
  scope: string;
  systemSize: number;
}

export interface AdjustmentsNeededData extends BaseEmailData {
  teamEmail: string;
  sellerName: string;
  clientName: string;
  adjustments: string;
}

export interface BuildPartnerSignedData extends BaseEmailData {
  teamEmail: string;
  sellerEmail: string;
  mentorEmail: string;
}

export interface SiteVisitAdjustmentsData extends BaseEmailData {
  teamEmail: string;
  adjustments: string;
}

export interface CommissionData extends BaseEmailData {
  sellerEmail: string;
  mentorEmail: string;
  teamEmail: string;
  sellerName: string;
  mentorName: string;
  projectContactName: string;
  sellerCommission: number;
  mentorCommission: number;
}

export interface EquipmentStatusData extends BaseEmailData {
  sellerEmail: string;
  mentorEmail: string;
  teamEmail: string;
}

export interface InstallationData extends BaseEmailData {
  sellerEmail: string;
  mentorEmail: string;
  teamEmail: string;
  projectContactName: string;
  netSystemCost: number;
}

export interface SystemStatusData extends BaseEmailData {
  sellerEmail: string;
  mentorEmail: string;
  teamEmail: string;
  systemSize: number;
}

export interface ProjectCompletedData extends BaseEmailData {
  sellerEmail: string;
  mentorEmail: string;
  systemSize: number;
}

// Email type enum
export enum EmailType {
  MENTOR_INVITATION = 'mentor_invitation',
  SELLER_MENTOR_ACCEPTED = 'seller_mentor_accepted',
  STAGE_CHANGE = 'stage_change',
  QUICK_QUOTE_READY = 'quick_quote_ready',
  CLIENT_REVIEW_SCHEDULING = 'client_review_scheduling',
  ADDITIONAL_INFO_REQUEST = 'additional_info_request',
  NEW_PROPOSAL_REQUEST = 'new_proposal_request',
  EPC_INVITATION = 'epc_invitation',
  ADJUSTMENTS_NEEDED = 'adjustments_needed',
  BUILD_PARTNER_SIGNED = 'build_partner_signed',
  SITE_VISIT_ADJUSTMENTS = 'site_visit_adjustments',
  COMMISSION_M1 = 'commission_m1',
  EQUIPMENT_SHIPPED = 'equipment_shipped',
  EQUIPMENT_LANDED = 'equipment_landed',
  INSTALLATION_STARTED = 'installation_started',
  INSTALLATION_COMPLETED = 'installation_completed',
  COMMISSION_M2 = 'commission_m2',
  INSPECTION_SCHEDULED = 'inspection_scheduled',
  INSPECTION_COMPLETED = 'inspection_completed',
  FINAL_INVOICE_PAID = 'final_invoice_paid',
  SYSTEM_SWITCHED_ON = 'system_switched_on',
  PROJECT_COMPLETED = 'project_completed'
}

// Email data type mapping
export type EmailDataMap = {
  [EmailType.MENTOR_INVITATION]: MentorInvitationData;
  [EmailType.SELLER_MENTOR_ACCEPTED]: SellerMentorAcceptedData;
  [EmailType.STAGE_CHANGE]: StageChangeData;
  [EmailType.QUICK_QUOTE_READY]: QuickQuoteReadyData;
  [EmailType.CLIENT_REVIEW_SCHEDULING]: ClientReviewSchedulingData;
  [EmailType.ADDITIONAL_INFO_REQUEST]: AdditionalInfoRequestData;
  [EmailType.NEW_PROPOSAL_REQUEST]: NewProposalRequestData;
  [EmailType.EPC_INVITATION]: EpcInvitationData;
  [EmailType.ADJUSTMENTS_NEEDED]: AdjustmentsNeededData;
  [EmailType.BUILD_PARTNER_SIGNED]: BuildPartnerSignedData;
  [EmailType.SITE_VISIT_ADJUSTMENTS]: SiteVisitAdjustmentsData;
  [EmailType.COMMISSION_M1]: CommissionData;
  [EmailType.EQUIPMENT_SHIPPED]: EquipmentStatusData;
  [EmailType.EQUIPMENT_LANDED]: EquipmentStatusData;
  [EmailType.INSTALLATION_STARTED]: EquipmentStatusData;
  [EmailType.INSTALLATION_COMPLETED]: InstallationData;
  [EmailType.COMMISSION_M2]: CommissionData;
  [EmailType.INSPECTION_SCHEDULED]: EquipmentStatusData;
  [EmailType.INSPECTION_COMPLETED]: InstallationData;
  [EmailType.FINAL_INVOICE_PAID]: BaseEmailData & { teamEmail: string };
  [EmailType.SYSTEM_SWITCHED_ON]: SystemStatusData;
  [EmailType.PROJECT_COMPLETED]: ProjectCompletedData;
} 