"use server";

import { connectDB } from "@/lib/mongodb";
import User from "@/model/user";
import { v4 as uuidv4 } from "uuid";
// import { clerkClient } from "@clerk/clerk-sdk-node";
import { clerkClient, clerkMiddleware, getAuth } from '@clerk/express'

export async function checkEmails(emails: string[]) {
  try {
    await connectDB();

    // Trim emails before querying DB
    const trimmedEmails = emails.map((e) => e.trim());

    // Find users in DB
    const existingUsers = await User.find(
      { email: { $in: trimmedEmails } },
      { email: 1, _id: 0 }
    );

    const existingEmails = new Set(existingUsers.map((u) => u.email));

    // Filter emails not found in DB
    const notFound = trimmedEmails.filter((e) => !existingEmails.has(e));

    return {
      success: true,
      notFound,
      existingCount: existingUsers.length,
    };
  } catch (error) {
    console.error("CSV check error:", error);
    return { success: false, notFound: [], error: "Server Error" };
  }
}

interface UserData {
  userType: string;
  email: string;
  phone: string;
  state: string;
  status: string;
  useSurgeReferralLink: string;
  whySurgeReferralLink: string;
  firstName: string;
  lastName: string;
}

interface CreateUsersResult {
  success: boolean;
  created: string[];
  alreadyExists: string[];
  failed: { email: string; error: string }[];
  summary: {
    total: number;
    createdCount: number;
    existingCount: number;
    failedCount: number;
  };
}

export async function createUsersFromArray(
  users: UserData[]
): Promise<CreateUsersResult> {
  try {
    await connectDB();

    const created: string[] = [];
    const alreadyExists: string[] = [];
    const failed: { email: string; error: string }[] = [];

    // Process each user
    for (const userData of users) {
      try {
        // Check if user already exists
        const existingUser = await User.findOne({
          email: userData.email.trim(),
        });

        if (existingUser) {
          alreadyExists.push(userData.email);
          continue;
        }

        // Map status to match schema enum (capitalize first letter)
        const capitalizedStatus = userData.status
          ? userData.status.charAt(0).toUpperCase() + userData.status.slice(1)
          : "Active";

        const uniquePart = uuidv4().replace(/-/g, "").substring(0, 8);

        // Create new user
        const newUser = await User.create({
          userId: uniquePart,
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email.trim(),
          phone: userData.phone || undefined,
          city: userData.state,
          userType: userData.userType,
          provider: "csv-import",
          status: capitalizedStatus,
          useSurgeReferralLink: userData.useSurgeReferralLink,
          whySurgeReferralLink: userData.whySurgeReferralLink,
        });

        created.push(newUser.email);
        console.log(`✓ Created user: ${newUser.email}`);
      } catch (error: any) {
        console.error(`✗ Failed to create ${userData.email}:`, error.message);
        failed.push({
          email: userData.email,
          error: error.message || "Unknown error",
        });
      }
    }

    return {
      success: true,
      created,
      alreadyExists,
      failed,
      summary: {
        total: users.length,
        createdCount: created.length,
        existingCount: alreadyExists.length,
        failedCount: failed.length,
      },
    };
  } catch (error: any) {
    console.error("Create users error:", error);
    return {
      success: false,
      created: [],
      alreadyExists: [],
      failed: [],
      summary: {
        total: 0,
        createdCount: 0,
        existingCount: 0,
        failedCount: 0,
      },
    };
  }
}






interface UserData {
  userType: string;
  email: string;
  phone: string;
  state: string;
  status: string;
  useSurgeReferralLink: string;
  whySurgeReferralLink: string;
  firstName: string;
  lastName: string;
}

interface CreateClerkUsersResult {
  success: boolean;
  created: string[];
  alreadyExists: string[];
  failed: { email: string; error: string }[];
  summary: {
    total: number;
    createdCount: number;
    existingCount: number;
    failedCount: number;
  };
}

export async function createClerkAccounts(
 
): Promise<CreateClerkUsersResult> {
  try {
    const created: string[] = [];
    const alreadyExists: string[] = [];
    const failed: { email: string; error: string }[] = [];
await connectDB()
    const users = await User.find();

    for (const userData of users) {
      try {
        // Check if user already exists in Clerk
        const existingUsers = await clerkClient.users.getUserList({
          emailAddress: [userData.email.trim()],
        });

        if (existingUsers.data.length > 0) {
          alreadyExists.push(userData.email);
          console.log(`⚠ User already exists in Clerk: ${userData.email}`);
          continue;
        }

        // Create user in Clerk
        const clerkUser = await clerkClient.users.createUser({
          emailAddress: [userData.email.trim()],
          firstName: userData.firstName,
          lastName: userData.lastName,
          // Password not set - user will need to set via password reset
          skipPasswordRequirement: true,
          // User needs to verify email
          skipPasswordChecks: true,
        });

        created.push(userData.email);
        console.log(`✓ Created Clerk account: ${userData.email} (ID: ${clerkUser.id})`);
      } catch (error: any) {
        console.error(`✗ Failed to create Clerk account for ${userData.email}:`, error.message);
        failed.push({
          email: userData.email,
          error: error.message || "Unknown error",
        });
      }
    }

    return {
      success: true,
      created,
      alreadyExists,
      failed,
      summary: {
        total: users.length,
        createdCount: created.length,
        existingCount: alreadyExists.length,
        failedCount: failed.length,
      },
    };
  } catch (error: any) {
    console.error("Create Clerk accounts error:", error);
    return {
      success: false,
      created: [],
      alreadyExists: [],
      failed: [],
      summary: {
        total: 0,
        createdCount: 0,
        existingCount: 0,
        failedCount: 0,
      },
    };
  }
}