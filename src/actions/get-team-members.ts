"use server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/model/user";

import updateList from "./update-tree.json"; // your 186 users

export async function getTeamMembers() {
  try {
    await connectDB();

    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const clerkUser = await currentUser();
    const userEmail = clerkUser?.emailAddresses?.[0]?.emailAddress;

    if (!userEmail) throw new Error("User email not found");
    console.log("userEmail", userEmail);

    const currentDbUser = await User.findOne({ email: userEmail });

    if (!currentDbUser) throw new Error("User not found in database");
    console.log(currentDbUser);

    const teamMembers = await User.find({
      sponsor: currentDbUser.sponsor,
    }).select(
      "firstName lastName email userType photos status sponsor createdAt"
    );

    const teamMembersCorrect = JSON.parse(JSON.stringify(teamMembers));

    const sponsorId = currentDbUser.useSurgeReferralLink.split("?")[1];

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      "https://app.usesurge.com";
    const referralLink = currentDbUser.useSurgeReferralLink
      ? `${appUrl}/signup?${sponsorId}`
      : null;

    return {
      success: true,
      referralLink,
      teamMembersCorrect,
    };
  } catch (error) {
    console.error("Error fetching team members:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch team members"
    );
  }
}

export async function getInvitedPeople() {
  try {
    await connectDB();

    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const clerkUser = await currentUser();
    const userEmail = clerkUser?.emailAddresses?.[0]?.emailAddress 

    if (!userEmail) throw new Error("User email not found");
    console.log("userEmail", userEmail);

    const currentDbUser = await User.findOne({ email: userEmail });

    if (!currentDbUser) throw new Error("User not found in database");
    console.log(currentDbUser);

    const sponsorId = currentDbUser?.useSurgeReferralLink
      ?.split("?")[1]
      .split("=");

    if (!sponsorId) throw new Error("Invalid sponsor ID");

    const teamMembers = await User.find({
      sponsor: sponsorId,
    }).select(
      "firstName lastName email userType photos status city state sponsor updatedAt phone"
    );

    const teamMembersCorrect = JSON.parse(JSON.stringify(teamMembers));

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      "https://platform.usesurge.com";
    
    const referralLink = currentDbUser.useSurgeReferralLink
      ? `${appUrl}/signup?${sponsorId}`
      : null;

    return {
      success: true,
      referralLink,
      teamMembersCorrect,
    };
  } catch (error) {
    console.error("Error fetching team members:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch team members"
    );
  }
}

export async function getMissingUser() {
  try {
    await connectDB();

    const usersWithoutSponsor = await User.find({
      $or: [
        { sponsor: { $exists: false } },
        { sponsor: "" },
        { sponsor: null },
      ],
    })
      .select("email firstName lastName")
      .lean();

    return {
      success: true,
      missingUserData: usersWithoutSponsor,
    };
  } catch (error) {
    console.error("Error fetching team members:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to fetch team members"
    );
  }
}

export async function bulkUpdateUsers() {
  try {
    await connectDB();

    let updatedCount = 0;
    let updatedUsers = [];
    let notFound = [];

    for (const u of updateList) {
      const cleanedSponsor = u.Sponsor.replace(/\s+/g, "");
      const result = await User.findOneAndUpdate(
        { email: u.Email },
        {
          sponsor: cleanedSponsor,
          status: u.Status,
        },
        { new: true }
      );

      console.log(result);

      if (result) {
        updatedCount++;
        updatedUsers.push(result); // push updated doc
      } else {
        notFound.push(u.Email);
      }
    }

    return {
      success: true,
      updatedCount,
      updatedUsers,
      notFound,
    };
  } catch (error) {
    console.error("Bulk update error:", error);
    throw new Error(
      error instanceof Error ? error.message : "Bulk update failed"
    );
  }
}
