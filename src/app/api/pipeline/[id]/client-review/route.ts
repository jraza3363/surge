import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { ProposalService } from "@/services/proposal.service";

export async function POST(request: Request, context: any) {
  try {
    const params = await context.params;
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const reviewData = await request.json();
    await ProposalService.processClientReviewComplete(params.id, reviewData);

    return NextResponse.json({
      success: true,
      message: "Client review processed successfully"
    });
  } catch (error: any) {
    console.error("Error processing client review:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
} 