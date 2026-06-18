import { NextResponse } from "next/server";
import FinalProposal from "@/model/task/proposal";
import { connectDB } from "@/lib/mongodb";
import { checkUserRestrictions } from "@/lib/permissions/api-guards";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    
    // Check user restrictions
    const restrictionCheck = await checkUserRestrictions();
    if (!restrictionCheck.success) {
      return restrictionCheck.response!;
    }
    
    // Block seller/mentor from final proposal steps
    if (restrictionCheck.isRestricted) {
      return NextResponse.json({ error: `Forbidden for ${restrictionCheck.userType}` }, { status: 403 });
    }
    
    const params = await context.params;
    const projectId = params.id;
    // Mark finalProposalSent as complete in FinalProposal (finalproposals)
    const result = await FinalProposal.updateOne(
      { projectId },
      { $set: { 'finalProposalSent.completed': true, projectId } },
      { upsert: true }
    );
    if (result.matchedCount === 0 && result.upsertedCount === 0) {
      return NextResponse.json({ error: "No matching proposal found and not created." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating final proposal sent:", error);
    return NextResponse.json({ error: "Failed to update final proposal sent" }, { status: 500 });
  }
} 