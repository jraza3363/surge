import { Schema, models, model, Document } from "mongoose";

export interface ICompanyNews extends Document {
  headline: string;
  description: string;
  imageUrl?: string;
  linkUrl?: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdBy: string; // email of admin who created it
  createdAt?: Date;
  updatedAt?: Date;
}

const companyNewsSchema = new Schema<ICompanyNews>(
  {
    headline: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String },
    linkUrl: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === "object") {
          if ("_id" in ret) delete (ret as any)._id;
          if ("__v" in ret) delete (ret as any).__v;
        }
      },
    },
    toObject: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === "object") {
          if ("_id" in ret) delete (ret as any)._id;
          if ("__v" in ret) delete (ret as any).__v;
        }
      },
    },
  }
);

export const CompanyNews =
  models?.CompanyNews || model<ICompanyNews>("CompanyNews", companyNewsSchema);
