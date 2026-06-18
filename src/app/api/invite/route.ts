import { NextResponse } from "next/server";
import sgMail from "@sendgrid/mail";
import { InvitedUser } from "@/types/user";

if (!process.env.SENDGRID_API_KEY) {
  throw new Error("SENDGRID_API_KEY is not set in environment variables");
}

// Initialize SendGrid with API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const SENDER_EMAIL = "team@usesurge.com";
const SIGN_IN_URL = "https://platform.usesurge.com/signin"; // Update this with your actual signin URL

// In-memory storage for invited users (replace with database in production)
let invitedUsers: InvitedUser[] = [];

export async function POST(request: Request) {
  try {
    const {
      recipientEmail,
      firstName,
      lastName,
      phone,
      state,
      role,
      inviteToken,
      dateInvited,
    } = await request.json();

    const acceptUrl = `${SIGN_IN_URL}?invite=${inviteToken}`;

    const msg = {
      to: recipientEmail,
      from: SENDER_EMAIL,
      subject: "You're invited to join Surge",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Surge!</h2>
          <p>Hi ${firstName} ${lastName},</p>
          <p>You've been invited to join Surge as a ${role}. Click the button below to accept your invitation and get started:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${acceptUrl}" 
               target="_blank"
               style="background-color: #E3FF00; 
                      color: #000000; 
                      padding: 12px 24px; 
                      text-decoration: none; 
                      border-radius: 999px; 
                      font-weight: 500;">
              Accept Invitation
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            If you didn't expect this invitation, you can safely ignore this email.
          </p>
        </div>
      `,
    };

    await sgMail.send(msg);

    // Store the invited user
    const newUser: InvitedUser = {
      id: Math.random().toString(36).substr(2, 9), // Replace with proper ID generation
      firstName,
      lastName,
      email: recipientEmail,
      phone,
      state,
      role,
      inviteToken,
      status: "Pending",
      dateInvited,
    };

    invitedUsers.push(newUser);

    return NextResponse.json({
      success: true,
      user: newUser,
    });
  } catch (error) {
    console.error("SendGrid Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send invitation" },
      { status: 500 }
    );
  }
}

// API route to get all invited users
export async function GET() {
  return NextResponse.json({ users: invitedUsers });
}
