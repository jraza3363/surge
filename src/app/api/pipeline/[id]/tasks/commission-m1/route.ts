import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import EngineeringPermitting from "@/model/task/engineering-permitting";
import { revalidatePath } from "next/cache";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const params = await context.params;
    const projectId = params.id;

    console.log(`[Commission M1] Manually marking commission as sent for projectId: ${projectId}`);

    // Update EngineeringPermitting: set commissionMOne to true
    const result = await EngineeringPermitting.updateOne(
      { projectId },
      { $set: { commissionMOne: true } },
      { upsert: true }
    );

    console.log('[Commission M1] EngineeringPermitting commissionMOne update result:', result);

    // Revalidate the pipeline page to reflect the changes
    try {
      revalidatePath(`/pipeline/${projectId}`);
    } catch (error) {
      console.warn('[Commission M1] Failed to revalidate path:', error);
    }

    return NextResponse.json({ 
      success: true, 
      message: "Commission M1 marked as sent successfully" 
    });

  } catch (error) {
    console.error("Error marking commission M1 as sent:", error);
    return NextResponse.json(
      { error: "Failed to mark commission M1 as sent" },
      { status: 500 }
    );
  }
}
