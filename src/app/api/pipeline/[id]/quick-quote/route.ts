import { NextResponse } from "next/server";
import { auth } from '@clerk/nextjs/server'
import { ProposalService } from "@/services/proposal.service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.json();
    const proposalDetails = await ProposalService.calculateAndSaveQuickQuote(
      id,
      formData
    );

    return NextResponse.json({
      success: true,
      data: proposalDetails,
      message: "Quick quote saved successfully"
    });
  } catch (error: any) {
    console.error("Error saving quick quote:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
} 