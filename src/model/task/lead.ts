import mongoose, { type Document, Schema } from "mongoose"
import { Types } from "mongoose";

// Interfaces for each task type in the Lead section
interface IMentorTask {
  type:string,
  mentorId: string
  mentorName: string
  dateSelected: Date
  completed: boolean
}

interface ISurgeReviewTask {
  reviewQualification: boolean
  additionalInfo?: string
  additionalInfoDate?: Date
  reviewedBy: string
  reviewDate: Date
  completed: boolean
}



// Main Lead interface
export interface ILead extends Document {
  projectId: string
  title: string
  taskId: string
  status: "pending" | "in_progress" | "completed"
  mentor: IMentorTask
  surgeReview: ISurgeReviewTask
  additionalInfo: boolean
  additionalInfoDate?: Date
  requestProposal: { completed: boolean, completedDate: Date }
  completedDate?: Date
  createdBy: Types.ObjectId;
}

// Schemas for each task
const mentorTaskSchema = new Schema<IMentorTask>({
  type:{type:String},
  mentorId: { type: String, required: true },
  mentorName: { type: String, required: true },
  dateSelected: { type: Date, default: Date.now },
  completed: { type: Boolean, default: false },
})

const surgeReviewTaskSchema = new Schema<ISurgeReviewTask>({
  reviewQualification: { type: Boolean, required: true },
  additionalInfo: { type: String },
  reviewedBy: { type: String, required: true },
  reviewDate: { type: Date, default: Date.now },
  completed: { type: Boolean, default: false },
})


// Main Lead schema
const leadSchema = new Schema<ILead>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Lead" },
    taskId:{type:String,default:"lead"},
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "in_progress",
    },
    mentor: mentorTaskSchema,
    surgeReview: surgeReviewTaskSchema,
    additionalInfo: { type: Boolean, },
    additionalInfoDate: { type: Date },
    requestProposal: { completed: Boolean, completedDate: Date },
    completedDate: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
)

const Lead = mongoose.models.Lead || mongoose.model<ILead>("Lead", leadSchema)

export default Lead

