import { Schema, model, models } from "mongoose";
import { TUser } from "./interface";

const userSchema = new Schema(
  {
    firstName: {
      type: String,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      trim: true,
    },
    userId: {
      type: String,
      unique: true,
    },
    state: {
      type: String,
    },
    phone: {
      type: String,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
    },
    companyAddress: {
      type: String,
      trim: true,
    },
    websiteURL: {
      type: String,
      trim: true,
    },
    yearsExperience: {
      type: String,
    },
    biography: {
      type: String,
      trim: true,
    },
    profilePicture: {
      type: String,
    },
    isValid: {
      type: Boolean,
      default: false,
    },
    provider: {
      type: String,
    },
    githubUsername: {
      type: String,
    },
    userType: {
      type: String,
    },
    city: {
      type: String,
    },
    zip: {
      type: String,
    },
    linkedinURL: {
      type: String,
    },
    photos: {
      imageUrl: { type: String, trim: true },
    },
    stripeAccountId: {
      type: String,
      trim: true,
    },
    stripeAccountStatus: {
      type: String,
      enum: ['pending', 'active', 'rejected', 'restricted'],
      default: 'pending',
    },
    stripeAccountDetailsSubmitted: {
      type: Boolean,
      default: false,
    },
    useSurgeReferralLink: {
      type:String,
      default:""
    },
    whySurgeReferralLink: {
      type:String,
      default:""
    },
    installTypes: {
      type: [String],
      default: [],
    },
    bookingLink: {
      type: Map,
      of: String,
      default: {},
    },
    calendlyConnected: {
      type: Boolean,
      default: false,
    },
    tempSignup: {
      tokenHash: { type: String },
      expiresAt: { type: Date },
      used: { type: Boolean, default: false },
      lastSentAt: { type: Date },
      completedAt: { type: Date },
      profileCompletedAt: { type: Date },
      docusealCompletedAt: { type: Date },
      signature: { type: String }, // Base64 encoded signature image
    },
    sponsor: {
      type: String,
      default:""
    },

    status: {
      type: String,
      enum: ['Active', 'Unpaid', 'Cancelled', 'Paused'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

const User = models?.User || model<TUser>("User", userSchema);
export default User;
