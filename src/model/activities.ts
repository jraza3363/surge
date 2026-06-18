import mongoose, { Document, Schema } from "mongoose";

interface IEvent {
  type: string;
  description: string;
}

export interface IActivity extends Document {
  user: {
    name: string;
  };
  event: IEvent;
  date: string;
  status: "New" | "Read";
}

const eventSchema = new Schema<IEvent>({
  type: { type: String, default: "" },
  description: { type: String, default: "" },
});

const activitySchema = new Schema<IActivity>(
  {
    user: {
      name: { type: String, default: "" },
    },
    event: eventSchema,
    date: { type: String, default: "" },
    status: { type: String, enum: ["New", "Read"], default: "New" },
  },
  { timestamps: true }
);

const Activity = mongoose.model<IActivity>("Activity", activitySchema);

export default Activity;
