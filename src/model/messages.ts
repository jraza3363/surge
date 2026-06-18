import mongoose, { Document, model, models, Schema } from "mongoose";

export interface IMessage extends Document {
  productID: string;
  userId: { type: Schema.Types.ObjectId; ref: "User" };
  replyContent: string;
  messageId: string;
  reactions: { content: String; userId: Schema.Types.ObjectId }[];
}

const messageSchema = new Schema<IMessage>(
  {
    productID: { type: String, require: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    replyContent: { type: String, require: true },
    messageId: { type: String, required: true, unique: true },
    reactions: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        content: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Message =
  models?.Message || model<IMessage>("Message", messageSchema);

export default Message;
