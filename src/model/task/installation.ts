import mongoose, { type Document, Schema, Types } from "mongoose";

export interface IInstallation extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  equipmentOrdered?: boolean;
  equipmentShipped?: boolean;
  equipmentShippedAt?: Date;
  equipmentLanded?: boolean;
  equipmentLandedAt?: Date;
  installationStarted?: boolean;
  installationStartedAt?: Date;
  installationCompleted?: boolean;
  installationCompletedAt?: Date;
  completedDate?: Date;
  thirtyFivePercentPaid?: boolean;
  commissionMTwo?: boolean;
  createdBy: Types.ObjectId;
}
const opportunitySchema = new Schema<IInstallation>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Installation" },
    taskId: { type: String, default: "installation" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "pending",
    },
    equipmentOrdered: { type: Boolean },
    equipmentShipped: { type: Boolean },
    equipmentShippedAt:{type:Date},
    equipmentLanded: { type: Boolean },
    equipmentLandedAt:{type:Date},
    installationStarted:{type:Boolean},
    installationStartedAt:{type:Date},
    installationCompleted:{type:Boolean},
    installationCompletedAt:{type:Date},
    thirtyFivePercentPaid: { type: Boolean },
    commissionMTwo:{type:Boolean},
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

const Installation =
  mongoose.models.Installation ||
  mongoose.model<IInstallation>("Installation", opportunitySchema);

export default Installation;
