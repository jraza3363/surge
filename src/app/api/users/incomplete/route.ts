import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import crypto from "crypto";

import { connectDB } from "@/lib/mongodb";
import User from "@/model/user";
import { EmailService } from "@/services/email.service";

async function requireAdmin() {
  const { userId } = await auth();

  if (!userId) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    } as const;
  }

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress
    ?.toLowerCase()
    .trim();

  if (!email) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    } as const;
  }

  const dbUser = await User.findOne({ email });
  const isAdmin = dbUser?.userType?.toLowerCase() === "admin";

  if (!isAdmin) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    } as const;
  }

  return { ok: true } as const;
}

function getDateRange(searchParams: URLSearchParams) {
  const dateParam = searchParams.get("date");
  const daysAgoParam = searchParams.get("daysAgo");

  let target = new Date();

  if (dateParam) {
    const parsed = new Date(dateParam);
    if (!Number.isNaN(parsed.getTime())) {
      target = parsed;
    }
  } else if (daysAgoParam) {
    const offset = Number(daysAgoParam);
    if (!Number.isNaN(offset)) {
      target.setDate(target.getDate() - offset);
    }
  }

  const start = new Date(target);
  start.setHours(0, 0, 0, 0);
  const end = new Date(target);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

export async function GET(request: NextRequest) {
  await connectDB();

  const authCheck = await requireAdmin();
  if (!authCheck.ok) {
    return authCheck.response;
  }

  try {
    // const { searchParams } = new URL(request.url);
    // const { start, end } = getDateRange(searchParams);

    const todayUsers = await User.find()
      .select(
        "firstName lastName email userType companyName tempSignup createdAt"
    )
       .sort({ createdAt: -1 })
      .lean()
      .exec();

    const users = todayUsers.map((user) => ({
      id: (user._id as { toString(): string }).toString(),
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      email: user.email,
      companyName: user.companyName ?? "",
      userType: user.userType ?? "",
      createdAt: user.createdAt,
      lastInvitationAt: user.tempSignup?.lastSentAt ?? null,
    }));

    return NextResponse.json({
      users,
    });
  } catch (error) {
    console.error("[users/incomplete][GET] Failed to load users", error);
    return NextResponse.json(
      { error: "Failed to load users" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  await connectDB();

  const authCheck = await requireAdmin();
  if (!authCheck.ok) {
    return authCheck.response;
  }

  let payload: { userIds?: string[] } = {};

  try {
    payload = await request.json();
  } catch (error) {
    console.error("[users/incomplete][POST] Invalid JSON body", error);
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const { userIds } = payload;

  if (!Array.isArray(userIds) || userIds.length === 0) {
    return NextResponse.json(
      { error: "userIds array is required" },
      { status: 400 }
    );
  }

  try {
    const invitees = await User.find({ _id: { $in: userIds } }).exec();

    if (invitees.length === 0) {
      return NextResponse.json(
        { error: "No matching users found" },
        { status: 404 }
      );
    }

    const hours = Number(process.env.TEMP_SIGNUP_TOKEN_HOURS ?? 48);
    const expiresAt = (hours > 0 ? hours : 48) * 60 * 60 * 1000;
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ??
      process.env.APP_URL ??
      "https://app.usesurge.com";

    await Promise.all(
      invitees.map(async (user) => {
        const rawToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto
          .createHash("sha256")
          .update(rawToken)
          .digest("hex");

        user.tempSignup = {
          tokenHash,
          expiresAt: new Date(Date.now() + expiresAt),
          used: false,
          lastSentAt: new Date(),
        };

        await user.save();

        const greetingName = user.firstName?.trim() || user.lastName || "there";
        const ctaUrl = `${appUrl}/signup/temp?token=${rawToken}&email=${encodeURIComponent(
          user.email
        )}`;

        console.log("ctaUrl", ctaUrl);
        
        await EmailService.sendSurgeTwoInvite({
          email: user.email,
          firstName: greetingName,
          ctaUrl,
        });
      })
    );

    return NextResponse.json({
      success: true,
      processed: invitees.length,
    });
  } catch (error) {
    console.error("[users/incomplete][POST] Failed to process invites", error);
    return NextResponse.json(
      { error: "Failed to send invitations" },
      { status: 500 }
    );
  }
}
