import mongoose, { Schema, Document, models } from "mongoose";

// Define an interface for TypeScript support
interface IStatus extends Document {
  statusName: string;
  statusId: string;
}

const StatusSchema = new Schema<IStatus>(
  {
    statusName: { type: String, required: true },
    statusId: { type: String, required: true },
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
  }
);

// Create and export the model
const Status = models.Status || mongoose.model<IStatus>("Status", StatusSchema);
export default Status;
