import mongoose, { type Document, Schema } from "mongoose";
import { Types } from "mongoose";


export interface IbuildPartnerSelected {
  solarBuildPartner: string[]; 
  roofBuildPartner: string[]; 
  completed:boolean
}
export interface IFinancingAllocated {
  financingType: "load" | "lease" | "ppa" | "cash";
  financePartner: string;
  completed:boolean
}

export interface IAllocatingPartners extends Document {
  projectId: string;
  title: string;
  taskId: string;
  status: "pending" | "in_progress" | "completed";
  buildPartnerSelected: IbuildPartnerSelected;
  buildPartnerSigned: boolean;
  buildPartnerSignedAt?: { type: Date },
  financingAllocated: IFinancingAllocated;
  completedDate: { type: Date },
  createdBy: { type: Types.ObjectId, ref: "User" },
}

const buildPartnerSelectedSchema = new Schema<IbuildPartnerSelected>({
  solarBuildPartner: [{ type: String }],
  roofBuildPartner: [{ type: String }],
  completed:{type:Boolean,default:false}
});
const financingAllocatedSchema = new Schema<IFinancingAllocated>({
  financingType: { type: String, enum: ["load", "lease", "ppa", "cash"] },
  financePartner: { type: String },
  completed:{type:Boolean,default:false}
});

const allocatingPartnersSchema = new Schema<IAllocatingPartners>(
  {
    projectId: { type: String, required: true, unique: true },
    title: { type: String, default: "Allocating Partners" },
    taskId: { type: String, default: "allocating-partners" },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "pending",
    },
    buildPartnerSelected: buildPartnerSelectedSchema,
    buildPartnerSigned: {type:Boolean,default:false},
    buildPartnerSignedAt: {type:Date},
    financingAllocated: financingAllocatedSchema,
    completedDate: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const AllocatingPartners =
  mongoose.models.allocatingPartners ||
  mongoose.model<IAllocatingPartners>(
    "allocatingPartners",
    allocatingPartnersSchema
  );

export default AllocatingPartners;