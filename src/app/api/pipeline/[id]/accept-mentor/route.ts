import { NextResponse } from "next/server";
import Lead from "@/model/task/lead";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const mentorEmail = searchParams.get("mentorEmail");
  if (!mentorEmail) {
    return NextResponse.json({ success: false, message: "Mentor email is required." }, { status: 400 });
  }
  await Lead.updateOne(
    { projectId: id },
    { $set: { "mentor.mentorId": mentorEmail, "mentor.accepted": true } }
  );
  // Optionally: send notification email to seller here
  // Redirect to dashboard or show success message
  return NextResponse.redirect("/dashboard?mentorAccepted=1");
} 