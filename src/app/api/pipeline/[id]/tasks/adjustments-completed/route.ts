import { NextResponse } from "next/server"
import QuickQuoted from "@/model/task/quickquoted"
import { connectDB } from "@/lib/mongodb"

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await connectDB();
    // When adjustments are completed, reset all relevant steps
    const result = await QuickQuoted.updateOne(
      { projectId: id },
      { $set: {
          'clientReviewScheduled.completed': false,
          'sellerReview.completed': false,
          'clientReviewCompleted.completed': false,
          'adjustmentsCompleted.completed': false
        }
      }
    );
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "No matching quickquoted found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating adjustments completed:", error);
    return NextResponse.json({ error: "Failed to update adjustments completed" }, { status: 500 });
  }
} 