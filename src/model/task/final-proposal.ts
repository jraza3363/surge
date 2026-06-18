import mongoose, { type Document, Schema } from "mongoose";
import { Types } from "mongoose";

// Interfaces for each task type in the Final Proposal section
interface IFinalProposal {
  completed: boolean;
  submittedDate: Date;
  proposalText: string;
}

// Main Final Proposal interface
export interface IFinalProposalDoc extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  finalProposal: IFinalProposal;
  finalproposalLoi:boolean,
  depositPaid:boolean,
  createdBy: Types.ObjectId;
}

const finalProposalSchema = new Schema<IFinalProposal>({
  completed: { type: Boolean, default: false },
  submittedDate: { type: Date },
  proposalText: { type: String },
});

// Main Final Proposal schema
const finalProposalSchemaMain = new Schema<IFinalProposalDoc>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Final Proposal" },
    taskId: { type: String, default: "final-proposal" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "in_progress",
    },
    finalProposal: finalProposalSchema,
    finalproposalLoi:{type:Boolean,default:false},
    depositPaid:{type:Boolean,default:false},
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const FinalProposal =
  mongoose.models.FinalProposal ||
  mongoose.model<IFinalProposalDoc>("FinalProposal", finalProposalSchemaMain);

export default FinalProposal;