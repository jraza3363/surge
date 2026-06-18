import mongoose, { type Document, Schema } from "mongoose";
import { Types } from "mongoose";

// Interfaces for each task type in the Final Proposal section
interface IFinalProposal {
  completed: boolean;
  submittedDate: Date;
  additionalInfo: string;
}

// Main Final Proposal interface
export interface ISiteAssessmentDoc extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  sitevisitScheduled: boolean;
  sitevisitScheduledAt?:Date,
  sitevisitCompleted:IFinalProposal,
  adjustmentCompleted:{type:Boolean,default:false},
  createdBy: Types.ObjectId;
}

const sitevisitCompletedSchema = new Schema<IFinalProposal>({
  completed: { type: Boolean, default: false },
  submittedDate: { type: Date },
  additionalInfo: { type: String },
});

// Main Final Proposal schema
const finalProposalSchemaMain = new Schema<ISiteAssessmentDoc>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Site Assessment" },
    taskId: { type: String, default: "site-assessment" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "in_progress",
    },
    sitevisitScheduled:{type:Boolean,default:false},
    sitevisitScheduledAt:{type:Date},
    sitevisitCompleted:sitevisitCompletedSchema,
    adjustmentCompleted:{type:Boolean,default:false},
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const SiteAssessment =
  mongoose.models.SiteAssessment ||
  mongoose.model<ISiteAssessmentDoc>("SiteAssessment", finalProposalSchemaMain);

export default SiteAssessment;