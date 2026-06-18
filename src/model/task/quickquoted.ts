import mongoose, { type Document, Schema } from "mongoose"

export interface IQuickQuoted extends Document {
  projectId: string;
  sellerReview: { completed: boolean };
  clientReviewScheduled: { createdScheduledAt: Date; completed: boolean };
  clientReviewCompleted: { completed: boolean; outcome?: string; reason?: string };
  adjustmentsCompleted: { completed: boolean };
  // Add more fields as needed for your workflow
}

const quickQuotedSchema = new Schema<IQuickQuoted>({
  projectId: { type: String, required: true, unique: true },
  sellerReview: {
    completed: { type: Boolean, default: false }
  },
  clientReviewScheduled: {
    createdScheduledAt: { type: Date},
    completed: { type: Boolean, default: false }
  },
  clientReviewCompleted: {
    completed: { type: Boolean, default: false },
    outcome: { type: String },
    reason: { type: String }
  },
  adjustmentsCompleted: {
    completed: { type: Boolean, default: false }
  }
  // Add more fields as needed
});

const QuickQuoted = mongoose.models.QuickQuoted || mongoose.model<IQuickQuoted>("QuickQuoted", quickQuotedSchema);

export default QuickQuoted; 