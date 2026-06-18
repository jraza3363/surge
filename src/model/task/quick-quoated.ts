import mongoose, { type Document, Schema } from "mongoose";
import { Types } from "mongoose";

// Interfaces for each task type in the Lead section
interface IMentorTask {
  type: string;
  mentorId: string;
  mentorName: string;
  dateSelected: Date;
  completed: boolean;
}

interface ISurgeReviewTask {
  reviewQualification: boolean;
  additionalInfo?: string;
  reviewedBy: string;
  reviewDate: Date;
  completed: boolean;
}

interface ISellerReview {
  completed: boolean;
  mailSent?: boolean;
  completedAt?: Date;
}

interface IClientReview {
  status:
    | "closed_loi"
    | "adjustments_needed"
    | "needs_time"
    | "not_ready"
    | "no_show"
    | "lost_declined"
    | "abandoned";
  adjustmentsNeeded?: string;
  declineReason?: string;
  abandonReason?: string;
  completed: boolean;
  reasonText?: string;
}

// Main Lead interface
export interface IQuickQuoted extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  mentor: IMentorTask;
  surgeReview: ISurgeReviewTask;
  sellerReview: ISellerReview;
  clientReviewScheduled:{isCompleted:boolean,email:string};
  adjustmentCompleted:{completed:boolean,completedDate:Date},
  clientReviewCompleted: IClientReview;
  additionalInfo: boolean;
  requestProposal: { completed: boolean; completedDate: Date };
  completedDate?: Date;
  createdBy: Types.ObjectId;
}



const sellerReviewSchema = new Schema<ISellerReview>({
  completed: { type: Boolean, default: false },
  mailSent: { type: Boolean, default: false },
  completedAt: { type: Date },
}, { _id: false });


const clientReviewSchema = new Schema<IClientReview>({
  status: {
    type: String,
    enum: [
      "closed_loi",
      "adjustments_needed",
      "needs_time",
      "not_ready",
      "no_show",
      "lost_declined",
      "abandoned",
    ],
    required: true,
  },
  // Indicates whether adjustments are needed based on client review
  adjustmentsNeeded: { type: Boolean },
  declineReason: { type: String },
  abandonReason: { type: String },
  reasonText: { type: String },
  completed: { type: Boolean, default: false },
});
const clientReviewScheduleSchema = new Schema(
  {
    isCompleted: { type: Boolean, default: false },
    email: { type: String, required: true },
  },
  { _id: false } // Optional: Prevents Mongoose from creating a separate _id for this subdocument
);
// Main Lead schema
const quickQuotedSchema = new Schema<IQuickQuoted>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Quick Quoted" },
    taskId: { type: String, default: "quick-quoted" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "in_progress",
    },
    sellerReview: sellerReviewSchema, 
    clientReviewScheduled: clientReviewScheduleSchema,
    clientReviewCompleted: clientReviewSchema,
    requestProposal: { completed: Boolean, completedDate: Date },
    completedDate: { type: Date },
    adjustmentCompleted: { completed: Boolean, completedDate: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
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

const QuickQuoted =
  mongoose.models.QuickQuoted ||
  mongoose.model<IQuickQuoted>("QuickQuoted", quickQuotedSchema);

export default QuickQuoted;
