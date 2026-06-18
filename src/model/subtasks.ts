import mongoose, { Schema, model, models, Document } from "mongoose";
import { boolean } from "zod";

export interface ITask {
  type: string;
  label: string;
}

export interface ISubTask extends Document {
  title: string;
  subTaskId: string;
  tasks: ITask[];
}
const taskSchema = new Schema<ITask>(
  {
    type: { type: String },
    label: { type: String },
  },
  { _id: false }
);
const subTaskSchema = new Schema<ISubTask>(
  {
    subTaskId: { type: String },
    title: { type: String },
    tasks: [taskSchema],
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

export const SubTask =
  models.SubTask || model<ISubTask>("SubTask", subTaskSchema);
