import { IPhotos } from "@/interfaces/props";
import { Schema } from "mongoose";
type SubscriptionType = "basic" | "premium" | "enterprise";
export type UserRole =
  | "user"
  | "admin"
  | "apprentice_seller"
  | "pro_seller"
  | "mentor_seller"
  | "mentor"
  | "epc"
  | "product_partner"
  | "finance_partner";

export type TUser = {
  email: string;
  sponsor?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  companyName?: string;
  companyAddress?: string;
  zip?: string;
  linkedinURL?: string;
  websiteURL?: string;
  yearsExperience?: string; // Can be string or number depending on dropdown values
  biography?: string;
  picture?: string; // URL or path to the uploaded profile picture
  isValid?: boolean;
  city?: string;
  state?: string;
  userType?: string;
  installTypes?: string[];
  photos: IPhotos;
  createdBy?: Schema.Types.ObjectId;
  stripeAccountId?: string;
  stripeAccountStatus?: "Pending" | "Active" | "Rejected" | "Restricted";
  stripeAccountDetailsSubmitted?: boolean;
  useSurgeReferralLink?: string;
  whySurgeReferralLink?: string;
  bookingLink?: Record<string, string>;
  calendlyConnected?: boolean;
  tempSignup?: {
    tokenHash?: string;
    expiresAt?: Date;
    used?: boolean;
    lastSentAt?: Date;
    completedAt?: Date;
    profileCompletedAt?: Date;
    docusealCompletedAt?: Date;
    signature?: string; // Base64 encoded signature image
  };
};
