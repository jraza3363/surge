import { NextResponse } from "next/server"
import QuickQuoted from "@/model/task/quickquoted"
import { connectDB } from "@/lib/mongodb"

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await connectDB();
    const { completed } = await request.json();
    const projectId = id;
    const result = await QuickQuoted.updateOne(
      { projectId },
      { $set: { 'clientReviewCompleted.completed': completed } }
    );
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "No matching quickquoted found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating client review completed:", error);
    return NextResponse.json({ error: "Failed to update client review completed" }, { status: 500 });
  }
} 