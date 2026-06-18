import { NextResponse } from "next/server";
import QuickQuoted from "@/model/task/quickquoted";
import { connectDB } from "@/lib/mongodb";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { reviewed } = await request.json();
    const { id: projectId } = await params;
    const result = await QuickQuoted.updateOne(
      { projectId },
      { $set: { 'sellerReview.completed': reviewed } },
      { upsert: true }
    );
    if (result.matchedCount === 0 && result.upsertedCount === 0) {
      return NextResponse.json(
        { error: "No matching quickquoted found and not created." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating seller review (quickquoted):", error);
    return NextResponse.json(
      { error: "Failed to update seller review" },
      { status: 500 }
    );
  }
}
