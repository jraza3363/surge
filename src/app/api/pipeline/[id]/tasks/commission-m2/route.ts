import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Installation from "@/model/task/installation";
import { revalidatePath } from "next/cache";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const params = await context.params;
    const projectId = params.id;

    console.log(`[Commission M2] Manually marking commission as sent for projectId: ${projectId}`);

    // Update Installation: set commissionMTwo to true
    const result = await Installation.updateOne(
      { projectId },
      { $set: { commissionMTwo: true } },
      { upsert: true }
    );

    console.log('[Commission M2] Installation commissionMTwo update result:', result);

    // Revalidate the pipeline page to reflect the changes
    try {
      revalidatePath(`/pipeline/${projectId}`);
    } catch (error) {
      console.warn('[Commission M2] Failed to revalidate path:', error);
    }

    return NextResponse.json({ 
      success: true, 
      message: "Commission M2 marked as sent successfully" 
    });

  } catch (error) {
    console.error("Error marking commission M2 as sent:", error);
    return NextResponse.json(
      { error: "Failed to mark commission M2 as sent" },
      { status: 500 }
    );
  }
}
