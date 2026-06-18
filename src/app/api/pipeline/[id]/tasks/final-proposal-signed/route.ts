import { NextResponse } from "next/server";
import FinalProposalStatus from "@/model/task/proposal";
import FinalProposalDoc from "@/model/task/final-proposal";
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
    // 1) Mark finalProposalSigned as complete in status collection (finalproposals)
    const result = await FinalProposalStatus.updateOne(
      { projectId },
      { $set: { 'finalProposalSigned.completed': true, projectId } },
      { upsert: true }
    );
    // 2) Also mark legacy/doc record where finalProposal + finalproposalLoi live
    await FinalProposalDoc.findOneAndUpdate(
      { projectId },
      { $set: { finalproposalLoi: true } },
      { upsert: true, new: true }
    );
    if (result.matchedCount === 0 && result.upsertedCount === 0) {
      return NextResponse.json({ error: "No matching proposal found and not created." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating final proposal signed:", error);
    return NextResponse.json({ error: "Failed to update final proposal signed" }, { status: 500 });
  }
} 