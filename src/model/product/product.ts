import { boolean } from "zod";
import { IProduct } from "./interface";
import { Document, Model, Schema, models, model } from "mongoose";

const productsSchema = new Schema<IProduct>(
  {
    statusData: {
      statusType: { type: String },
      statusId: { type: Schema.Types.ObjectId, ref: "Status" },
    },
    isFormCompleted: { type: Boolean },
    userEmail: { type: String, require: true },
    productID: { type: String, unique: true, require: true },
    rated: {
      type: String,
      trim: true,
    },
    projectProgress: {
      percentage: { type: Number },
      taskName: { type: String },
    },
    detailId: { type: Schema.Types.ObjectId, ref: "Detail" },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    photoId: { type: Schema.Types.ObjectId, ref: "Photo" },
    documentId: { type: Schema.Types.ObjectId, ref: "Document" },
    financialId: { type: Schema.Types.ObjectId, ref: "Financial" },
    activityId: { type: Schema.Types.ObjectId, ref: "Activity" },
    messageId: { type: Schema.Types.ObjectId, ref: "Message" },
    subTaskId: [{ type: Schema.Types.ObjectId, ref: "Subtask" }],
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('_id' in ret) delete (ret as any)._id;
          if ('__v' in ret) delete (ret as any).__v;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
    toObject: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('_id' in ret) delete (ret as any)._id;
          if ('__v' in ret) delete (ret as any).__v;
          if ('createdAt' in ret) delete (ret as any).createdAt;
          if ('updatedAt' in ret) delete (ret as any).updatedAt;
        }
      },
    },
  }
);

export const Product =
  models?.Product || model<IProduct>("Product", productsSchema);
