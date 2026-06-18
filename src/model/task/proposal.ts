import mongoose from "mongoose";

export interface IProposalDetails {
  projectId: string;
  proposalFile: string;
  systemSize: number;
  pricePerWatt: number;
  surgeMarkupPerWatt: number;
  totalIncentiveAmount: number;
  commissionSplit: "25/75 ES/MS" | "50/50 ES/MS" | "75/25 ES/MS";
  grossSystemCost: number;
  surgeCommissionPool: number;
  netSystemCost: number;
  sponsorPayout: number;
  surgeProfit: number;
  totalCommissionPayouts: number;
  sellerCommission: number;
  mentorCommission: number;
  depositAmount: number;
  acceptedBySellerDate?: Date;
  clientReviewStatus?: string;
  clientReviewStatusNotes?: string;
  stripeDepositInvoiceId?: string;
  stripeDepositInvoiceUrl?: string;
  docusealLOISubmissionId?: number;
  depositInvoicePaidDate?: Date;
  docusealLOISignedDate?: Date;
  finalProposalSent: {
    completed: boolean;
  };
  finalProposalSigned: {
    completed: boolean;
  };
  depositPaid: {
    completed: boolean;
  };
}

const proposalSchema = new mongoose.Schema<IProposalDetails>(
  {
    projectId: { type: String, required: true },
    proposalFile: { type: String },
    systemSize: { type: Number },
    pricePerWatt: { type: Number },
    surgeMarkupPerWatt: { type: Number },
    totalIncentiveAmount: { type: Number },
    commissionSplit: { 
      type: String,
      enum: ["25/75 ES/MS", "50/50 ES/MS", "75/25 ES/MS"]
    },
    grossSystemCost: { type: Number },
    surgeCommissionPool: { type: Number },
    netSystemCost: { type: Number },
    sponsorPayout: { type: Number },
    surgeProfit: { type: Number },
    totalCommissionPayouts: { type: Number },
    sellerCommission: { type: Number },
    mentorCommission: { type: Number },
    depositAmount: { type: Number },
    acceptedBySellerDate: { type: Date },
    clientReviewStatus: { type: String },
    clientReviewStatusNotes: { type: String },
    stripeDepositInvoiceId: { type: String },
    stripeDepositInvoiceUrl: { type: String },
    docusealLOISubmissionId: { type: Number },
    depositInvoicePaidDate: { type: Date },
    docusealLOISignedDate: { type: Date },
    finalProposalSent: {
      completed: { type: Boolean, default: false }
    },
    finalProposalSigned: {
      completed: { type: Boolean, default: false }
    },
    depositPaid: {
      completed: { type: Boolean, default: false }
    },
  },
  { timestamps: true, collection: "finalproposals" }
);

export default mongoose.models.FinalProposal || mongoose.model<IProposalDetails>("FinalProposal", proposalSchema); 