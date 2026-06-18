import mongoose, { type Document, Schema } from "mongoose";
import { Types } from "mongoose";

// Interfaces for each task type in the Final Proposal section
interface IFinalProposal {
  completed: boolean;
  submittedDate: Date;
  additionalInfo: string;
}

// Main Final Proposal interface
export interface IFinalContractDoc extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  createSendConsAgreement: {isSent: boolean,submittedDate: Date};
  contractAgreementSigned?:boolean,
  tenPercentPaid?:boolean,
  createdBy: Types.ObjectId;
}

const finalProposalSchemaMain = new Schema<IFinalContractDoc>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Final Contract" },
    taskId: { type: String, default: "final-contract" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "in_progress",
    },
    createSendConsAgreement:{isSent: {type:Boolean,default:false},submittedDate: { type: Date }},
    contractAgreementSigned:{type:Boolean,default:false},
    tenPercentPaid:{type:Boolean,default:false},
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const FinalContract =
  mongoose.models.FinalContract ||
  mongoose.model<IFinalContractDoc>("FinalContract", finalProposalSchemaMain);

export default FinalContract;