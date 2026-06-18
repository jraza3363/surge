import mongoose, { type Document, Schema } from "mongoose";

export interface INotes extends Document {
  projectId: string;
  projectNotes: string;
  internalNotes: string;
  lastUpdated: Date;
}

const notesSchema = new Schema<INotes>(
  {
    projectId: { type: String, required: true, unique: true },
    projectNotes: { type: String, default: "" },
    internalNotes: { type: String, default: "" },
    lastUpdated: { type: Date, default: Date.now },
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
  }
);

const Notes = mongoose.models.Notes || mongoose.model<INotes>("Notes", notesSchema);
export default Notes;
