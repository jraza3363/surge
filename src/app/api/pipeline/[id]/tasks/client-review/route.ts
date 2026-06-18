import { NextResponse } from "next/server"
import { EmailService } from "@/services/email.service"

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { outcome, reason, sellerName, clientName, projectName, teamEmail } = await request.json()

    if (outcome === "adjustments") {
      await EmailService.sendAdjustmentsNeeded({
        teamEmail,
        sellerName,
        clientName,
        projectName,
        adjustments: reason,
        projectId: id
      })
    }

    // Here you would also save the outcome to your database
    // const result = await prisma.opportunity.update({
    //   where: { id: params.id },
    //   data: { 
    //     clientReviewCompleted: { completed: true, outcome, reason }
    //   }
    // })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in client review API:", error)
    return NextResponse.json(
      { error: "Failed to process client review" },
      { status: 500 }
    )
  }
} 