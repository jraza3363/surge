import { Types } from "mongoose";
import { IDetails } from "../details";
// import { IFinancial } from "../financials";
import { IActivity } from "../activities";
import { IMessage } from "../messages";
import { IDocument } from "../documents";
import { IPhotos } from "@/interfaces/props";

export interface IProduct {
  statusData: {
    statusType: string;
    statusId: Types.ObjectId;
  };
  projectProgress: {
    percentage: { type: Number };
    taskName: { type: String };
  };
  stateType: string;
  userEmail: string;
  productID: string;
  isFormCompleted: boolean;
  rated?: string;
  detailId: Types.ObjectId;
  photoId: Types.ObjectId;
  userId?: Types.ObjectId; // Add documents field
  documentId?: Types.ObjectId; // Add documents field
  financialId: Types.ObjectId;
  activityId: Types.ObjectId;
  messageId: Types.ObjectId;
  subTaskId: Types.ObjectId[];
}
