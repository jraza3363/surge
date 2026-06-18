import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

import { connectDB } from "@/lib/mongodb";
import User from "@/model/user";
import {
  listMissingProfileFields,
  REQUIRED_PROFILE_FIELDS,
} from "@/lib/users/profile-fields";
import { clerkClient } from "@clerk/nextjs/server";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function resolveUser(emailRaw: string, token: string) {
  if (!token || !emailRaw) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Token and email are required" },
        { status: 400 },
      ),
    } as const;
  }

  const email = emailRaw.toLowerCase().trim();

  await connectDB();

  const user = await User.findOne({ email });

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Invite not found" }, { status: 404 }),
    } as const;
  }

  if (!user.tempSignup?.tokenHash || !user.tempSignup?.expiresAt) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invite has not been issued for this user" },
        { status: 400 },
      ),
    } as const;
  }

  if (user.tempSignup.completedAt) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invite already completed" },
        { status: 410 },
      ),
    } as const;
  }

  if (user.tempSignup.expiresAt < new Date()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invite link has expired" },
        { status: 410 },
      ),
    } as const;
  }

  const hashed = hashToken(token);
  if (hashed !== user.tempSignup.tokenHash) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid invite token" },
        { status: 401 },
      ),
    } as const;
  }

  return { ok: true, user } as const;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const result = await resolveUser(email, token);
  if (!result.ok) {
    return result.response;
  }

  const user = result.user;
  const userData = user.toObject();

  // Check if user exists in Clerk
  let hasClerkAccount = false;
  if (user.userId) {
    hasClerkAccount = true;
  } else {
    try {
      const client = await clerkClient();
      const clerkLookup = await client.users.getUserList({
        emailAddress: [user.email],
        limit: 1,
      });
      hasClerkAccount = clerkLookup?.data?.[0]?.id ? true : false;
    } catch (err) {
      // Ignore error, assume no Clerk account
    }
  }

  return NextResponse.json({
    success: true,
    user: {
      email: user.email,
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      phone: user.phone ?? "",
      companyName: user.companyName ?? "",
      companyAddress: user.companyAddress ?? "",
      city: user.city ?? "",
      state: user.state ?? "",
      zip: user.zip ?? "",
      linkedinURL: user.linkedinURL ?? "",
      biography: user.biography ?? "",
      yearsExperience: user.yearsExperience ?? "",
      bookingLink: Object.fromEntries(
        user.bookingLink instanceof Map
          ? user.bookingLink.entries()
          : Object.entries(user.bookingLink ?? {}),
      ),
      photoUrl: user.photos?.imageUrl ?? "",
    },
    missingFields: listMissingProfileFields(userData),
    expiresAt: user.tempSignup?.expiresAt ?? null,
    requiredFields: REQUIRED_PROFILE_FIELDS,
    profileCompletedAt: user.tempSignup?.profileCompletedAt ?? null,
    docusealCompletedAt: user.tempSignup?.docusealCompletedAt ?? null,
    hasClerkAccount,
  });
}

export async function POST(request: NextRequest) {
  let payload: {
    token?: string;
    email?: string;
    profile?: Record<string, any>;
    action?: "profile" | "docuseal";
    signature?: string;
  } = {};

  try {
    payload = await request.json();
  } catch (error) {
    console.error("[temp-signup][POST] Invalid JSON body", error);
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const { token = "", email = "", profile = {}, action = "profile", signature } = payload;

  const result = await resolveUser(email, token);
  if (!result.ok) {
    return result.response;
  }

  const user = result.user;

  if (action === "docuseal") {
    const now = new Date();
    const profileAlreadyDone = Boolean(user.tempSignup?.profileCompletedAt);

    user.tempSignup = {
      ...user.tempSignup,
      docusealCompletedAt: now,
      completedAt: profileAlreadyDone
        ? now
        : user.tempSignup?.completedAt ?? undefined,
      used: profileAlreadyDone ? true : user.tempSignup?.used ?? false,
      signature: signature || user.tempSignup?.signature,
    };

    await user.save();

    return NextResponse.json({ success: true });
  }

  // Password handling is now done on the frontend via Clerk's reset password flow
  // We only create new Clerk users if they don't exist
  if (typeof profile.password === "string" && profile.password.trim().length > 0) {
    if (profile.password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 },
      );
    }
    if (profile.password !== profile.confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 },
      );
    }

    // Only create new Clerk user if they don't exist
    // Password reset for existing users is handled on frontend
    try {
      let clerkUserId = user.userId;

      if (!clerkUserId) {
        const client = await clerkClient();
        const clerkLookup = await client.users.getUserList({
          emailAddress: [user.email],
          limit: 1,
        });

        clerkUserId = clerkLookup?.data?.[0]?.id;

        if (!clerkUserId) {
          // Only create if user doesn't exist in Clerk
          const created = await client.users.createUser({
            emailAddress: [user.email],
            password: profile.password,
            firstName: user.firstName ?? undefined,
            lastName: user.lastName ?? undefined,
          });

          clerkUserId = created.id;
          user.userId = clerkUserId;
          await user.save();
        }
      }
    } catch (err) {
      console.error("[temp-signup] Failed to create Clerk user", err);
      // Don't fail the request if Clerk user creation fails
      // The frontend will handle password reset flow
    }
  }

  const updatableFields: Array<[string, unknown]> = [
    ["firstName", profile.firstName],
    ["lastName", profile.lastName],
    ["phone", profile.phone],
    ["companyName", profile.companyName],
    ["companyAddress", profile.companyAddress],
    ["city", profile.city],
    ["state", profile.state],
    ["zip", profile.zip],
    ["linkedinURL", profile.linkedinURL],
    ["biography", profile.biography],
    ["yearsExperience", profile.yearsExperience],
  ];

  updatableFields.forEach(([key, value]) => {
    if (typeof value === "string") {
      user.set(key, value.trim());
    } else if (value !== undefined) {
      user.set(key, value);
    }
  });

  if (profile.bookingLink && typeof profile.bookingLink === "object") {
    user.bookingLink = profile.bookingLink;
  }

  if (profile.photoUrl && typeof profile.photoUrl === "string") {
    user.set("photos.imageUrl", profile.photoUrl.trim());
  }

  const now = new Date();
  const docusealAlreadyDone = Boolean(user.tempSignup?.docusealCompletedAt);

  user.tempSignup = {
    ...user.tempSignup,
    profileCompletedAt: now,
    completedAt:
      docusealAlreadyDone && !user.tempSignup?.completedAt
        ? now
        : user.tempSignup?.completedAt,
    used: docusealAlreadyDone ? true : user.tempSignup?.used ?? false,
  };

  await user.save();

  return NextResponse.json({
    success: true,
    missingFields: listMissingProfileFields(user.toObject()),
  });
}

