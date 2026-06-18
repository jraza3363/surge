import mongoose, { type Document, Schema } from "mongoose";

export interface IQuickQuoteTask {
  proposalData?: { url: string; size: number; type: string; name: string }[]; // File URL
  systemSize: number; // Changed from string to number
  pricePerWatt: number; // Changed from string to number
  surgeMarkup: number; // Changed from string to number
  incentiveAmount: number; // Changed from string to number
  commissionSplit: "25/75" | "50/50" | "75/25"; // ES/MS split options
  // New calculated fields
  grossSystemCost: number;
  surgeMargin: number;
  netSystemCost: number;
  sponsorPayout: number;
  surgeProfit: number;
  totalCommissionPayouts: number;
  sellerCommission: number;
  mentorCommission: number;
  depositAmount: number;

  completed: boolean;
  acceptedBySeller?: boolean;
  acceptedBySellerDate?: Date;
  revisionRequested?: boolean;
  revisionNotes?: string;
}
export interface IProductDetails {
  panel: string;
  inverter: string;
  storage: string;
  racking: string;
  evCharger: string;
  ems: string;
  commissionSplit: "25/75" | "50/50" | "75/25";
}
export interface IRoofAndEpcDetails {
  epcCandidateValue: string[]; // multiple selectable values
  roofCandidate: string; // could be 'other' or some default options
  otherRoofName: string;
  otherRoofEmail: string;
  otherRoofPhone: string;
}

// Main Opportunity interface
export interface IOpportunity extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  utilityBill: boolean;
  preliminaryDesign: boolean;
  preliminaryDesignCompletedAt?: Date;
  quickQuoteGenerated: IQuickQuoteTask;
  productDetails: IProductDetails;
  roofAndEpcDetails: IRoofAndEpcDetails;
  completedDate?: Date;
  docusealLOISubmission?: { submissionId: string,
  stripeDepositInvoiceId:string,
  stripeDepositInvoiceUrl:string}[]; 
}

const quickQuoteTaskSchema = new Schema<IQuickQuoteTask>({
  proposalData: [
    {
      url: { type: String, required: true },
      size: { type: Number, required: true },
      type: { type: String, required: true },
      name: { type: String, required: true },
    },
  ], // Array of uploaded files
  systemSize: { type: Number }, // Changed from String to Number
  pricePerWatt: { type: Number },
  surgeMarkup: { type: Number },
  incentiveAmount: { type: Number },
  commissionSplit: {
    type: String,
    enum: ["25/75", "50/50", "75/25"],
  },

  // New fields being added
  grossSystemCost: { type: Number },
  surgeMargin: { type: Number },
  netSystemCost: { type: Number },
  sponsorPayout: { type: Number },
  surgeProfit: { type: Number },
  totalCommissionPayouts: { type: Number },
  sellerCommission: { type: Number },
  mentorCommission: { type: Number },
  depositAmount: { type: Number },
  completed: { type: Boolean, default: false },
  acceptedBySeller: { type: Boolean },
  acceptedBySellerDate: { type: Date },
  revisionRequested: { type: Boolean },
  revisionNotes: { type: String },
});
const productDetailsSchema = new Schema(
  {
    panel: { type: String },
    inverter: { type: String },
    storage: { type: String },
    racking: { type: String },
    evCharger: { type: String },
    ems: { type: String },
    commissionSplit: {
      type: String,
      enum: ["25/75", "50/50", "75/25"],
    },
  },
  { _id: false } // Prevents MongoDB from auto-generating _id for this subdoc
);
const docusealLoiSubmissionSchema = new Schema(
  {
    submissionId: { type: String },
    stripeDepositInvoiceId:{type:String},
    stripeDepositInvoiceUrl:{type:String},
  },
  { _id: false } // Prevents MongoDB from auto-generating _id for this subdoc
);
const roofAndEpcDetailsSchema = new Schema<IRoofAndEpcDetails>(
  {
    epcCandidateValue: [{ type: String }],
    roofCandidate: { type: String },
    otherRoofName: { type: String },
    otherRoofEmail: { type: String },
    otherRoofPhone: { type: String },
  },
  { _id: false }
);

const opportunitySchema = new Schema<IOpportunity>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Opportunity" },
    taskId: { type: String, default: "opportunity" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "pending",
    },
    utilityBill: { type: Boolean },
    preliminaryDesign: { type: Boolean },
    quickQuoteGenerated: quickQuoteTaskSchema,
    productDetails: productDetailsSchema,
    roofAndEpcDetails: roofAndEpcDetailsSchema,
    completedDate: { type: Date },
    docusealLOISubmission: docusealLoiSubmissionSchema,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('__v' in ret) delete (ret as any).__v;
          if ('_id' in ret) delete (ret as any)._id;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
    toObject: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('__v' in ret) delete (ret as any).__v;
          if ('_id' in ret) delete (ret as any)._id;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
  }
);

const Opportunity =
  mongoose.models.Opportunity ||
  mongoose.model<IOpportunity>("Opportunity", opportunitySchema);

export default Opportunity;