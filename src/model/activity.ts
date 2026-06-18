import { Schema, models, model, Types } from "mongoose";

export interface IActivity {
  messageData: {
    messageType: string;
    message: string;
  };
  userName: string;
  status: string;
  detailId?: Types.ObjectId;
  photoId?: Types.ObjectId;
  email: string;
  documentId?: Types.ObjectId;
  financialId?: Types.ObjectId;
  activityId?: Types.ObjectId;
  messageId?: Types.ObjectId;
  productId?: string;
  createdAt?: Date;
}

const activitiesSchema = new Schema<IActivity>(
  {
    messageData: { messageType: String, message: String },
    detailId: { type: Schema.Types.ObjectId, ref: "Detail" },
    email: { type: String, required: true },
    userName: { type: String, required: true },
    status: { type: String, required: true },
    photoId: { type: Schema.Types.ObjectId, ref: "Photo" },
    documentId: { type: Schema.Types.ObjectId, ref: "Document" },
    financialId: { type: Schema.Types.ObjectId, ref: "Financial" },
    activityId: { type: Schema.Types.ObjectId, ref: "Activity" },
    messageId: { type: Schema.Types.ObjectId, ref: "Message" },
    productId: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_: any, ret: any) => {
        // Ensure optional deletes for TS
        if (ret && typeof ret === 'object') {
          if ('_id' in ret) delete (ret as any)._id;
          if ('__v' in ret) delete (ret as any).__v;
        }
      },
    },
    toObject: {
      transform: (_: any, ret: any) => {
        if (ret && typeof ret === 'object') {
          if ('_id' in ret) delete (ret as any)._id;
          if ('__v' in ret) delete (ret as any).__v;
        }
      },
    },
  }
);

export const Activity =
  models?.Activity || model<IActivity>("Activity", activitiesSchema);
