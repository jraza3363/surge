import mongoose, { Document, model, models, Schema } from "mongoose";

export interface IDocument extends Document {
  utilityBills: {
    url: string; // Fixed the typo (was `ur`)
    size: number;
    type: string;
    name: string;
  }[];
  intervalData: {
    url: string;
    size: number;
    type: string;
    name: string;
  }[];
  proposals: {
    url: string;
    size: number;
    type: string;
    name: string;
  }[];
  contracts: {
    url: string;
    size: number;
    type: string;
    name: string;
  }[];
  financials: {
    url: string;
    size: number;
    type: string;
    name: string;
  }[];
  siteSurvey: {
    url: string;
    size: number;
    type: string;
    name: string;
  }[];
  permits: {
    url: string;
    size: number;
    type: string;
    name: string;
  }[];
  productID: string;
}

const documentSchema = new Schema<IDocument>(
  {
    productID: { type: String, require: true },
    utilityBills: [
      {
        url: { type: String, required: true }, // Fixed `ur` → `url`
        size: { type: Number, required: true },
        type: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    intervalData: [
      {
        url: { type: String, required: true },
        size: { type: Number, required: true },
        type: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    proposals: [
      {
        url: { type: String, required: true },
        size: { type: Number, required: true },
        type: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    contracts: [
      {
        url: { type: String, required: true },
        size: { type: Number, required: true },
        type: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    financials: [
      {
        url: { type: String, required: true },
        size: { type: Number, required: true },
        type: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    siteSurvey: [
      {
        url: { type: String, required: true },
        size: { type: Number, required: true },
        type: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    permits: [
      {
        url: { type: String, required: true },
        size: { type: Number, required: true },
        type: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('__v' in ret) delete (ret as any).__v;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
    toObject: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('__v' in ret) delete (ret as any).__v;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
  }
);

const DocumentModel =
  models.Document || model<IDocument>("Document", documentSchema);
export default DocumentModel;
