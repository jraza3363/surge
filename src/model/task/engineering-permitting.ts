import mongoose, { type Document, Schema, Types } from "mongoose";

export interface IUploadPermitPackages {
  permitPackages?: { url: string; size: number; type: string; name: string }[]; // File URL
  utilityCompanyEmail: string; // Changed from string to number
  ahjEmailAddress: string; // Changed from string to number
 isSubmit:boolean
}

export interface IEngineeringPermitting extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  permitPackages?: IUploadPermitPackages;
  isFiftyPerPaid?: boolean;
  permitApproved?: boolean;
  permitApprovedAt?: Date;
  commissionMOne?: boolean;
  completedDate?: Date;
  createdBy: Types.ObjectId;
}

const permitPackagesSchema = new Schema<IUploadPermitPackages>(
  {
    permitPackages: [
      {
        url: { type: String },
        size: { type: Number },
        type: { type: String },
        name: { type: String },
      },
    ],
    utilityCompanyEmail: { type: String },
    ahjEmailAddress: { type: String },
    isSubmit: { type: Boolean },
  },
  { _id: false }
);

const opportunitySchema = new Schema<IEngineeringPermitting>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Engineering Permitting" },
    taskId: { type: String, default: "engineering-permitting" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "pending",
    },

    permitPackages: permitPackagesSchema,
    permitApproved: { type: Boolean },
    permitApprovedAt: { type: Date },
    isFiftyPerPaid: { type: Boolean },
    commissionMOne:{type:Boolean},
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

const EngineeringPermitting =
  mongoose.models.EngineeringPermitting ||
  mongoose.model<IEngineeringPermitting>("EngineeringPermitting", opportunitySchema);

export default EngineeringPermitting;
