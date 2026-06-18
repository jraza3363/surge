import mongoose, { type Document, Schema, Types } from "mongoose";

export interface IPTO extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  ptoInspectionScheduled: boolean; 
  ptoInspectionScheduledAt: Date; 
  inspectionCompleted: boolean; 
  inspectionCompletedAt?: Date; 
  fivePercentPaid: boolean; 
  fivePercentPaidAt?: Date; 
  systemSwitchedOn: boolean; 
  systemSwitchedOnAt?: Date; 
  ptoPartyCompleted: boolean; 
  ptoPartyCompletedAt?: Date; 
  completedDate?: Date;
  createdBy?:Types.ObjectId
}

const opportunitySchema = new Schema<IPTO>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "PTO" },
    taskId: { type: String, default: "pto" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "pending",
    },
    ptoInspectionScheduled: { type: Boolean },
    ptoInspectionScheduledAt: { type: Date },
    inspectionCompleted: { type: Boolean },
    inspectionCompletedAt: { type: Date },
    fivePercentPaid: { type: Boolean },
    fivePercentPaidAt: { type: Date },
    systemSwitchedOn: { type: Boolean },
    systemSwitchedOnAt: { type: Date },
    ptoPartyCompleted: { type: Boolean },
    ptoPartyCompletedAt: { type: Date },
    completedDate: { type: Date },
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

const PTO =
  mongoose.models.PTO ||
  mongoose.model<IPTO>("PTO", opportunitySchema);

export default PTO;
