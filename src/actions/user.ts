"use server";

import { connectDB } from "@/lib/mongodb";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { uploadToS3 } from "./upload-doc";

export async function checkUser(email: string) {
  try {
    await connectDB();
    const user = await User.findOne({ email });
    if (!user) {
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error checking user:", error);
    return null;
  }
}

export async function getUserData() {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    const getUserData = await User.findOne({
      email: userEmail,
    }).select("-_id -__v");

    if (!getUserData) {
      return {
        success: false,
        message: "Cannot get user data",
      };
    }
console.log("getUserData",getUserData);


    const cleanedData = JSON.parse(JSON.stringify(getUserData));

    return {
      success: true,
      data: cleanedData,
      message: "User data retrieved successfully",
    };
  } catch (error) {
    console.error("Error getting user data:", error);
    return { success: false, message: "Failed to get user data" };
  }
}

export async function updateUserData(formData: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  linkedinURL: string;
  companyName: string;
  address: string;
  city: string;
  yearsExperience: string;
  userType: string;
  biography: string;
  bookingLink: Record<string, string>;
  profilePhoto?: string; // Optional profile photo URL
}) {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not authenticated" };
    }

    // Validate required fields
    if (!formData.firstName || !formData.lastName) {
      return {
        success: false,
        message: "First name and last name are required",
      };
    }

    // Update user data
    const updatedUser = await User.findOneAndUpdate(
      { email: userEmail },
      {
        $set: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          linkedinURL: formData.linkedinURL,
          companyName: formData.companyName,
          address: formData.address,
          city: formData.city,
          yearsExperience: formData.yearsExperience
            ? parseInt(formData.yearsExperience)
            : 0,
          userType: formData.userType,
          biography: formData.biography,
          bookingLink: formData.bookingLink,
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return {
        success: false,
        message: "User not found",
      };
    }

    // Only revalidate if update was successful - this prevents unnecessary re-renders
    // The client-side state will update via the returned data, reducing server round-trips
    try {
      revalidatePath("/settings");
    } catch (revalidateError) {
      // Log but don't fail the request if revalidation fails
      console.warn("Failed to revalidate settings path:", revalidateError);
    }

    return {
      success: true,
      message: "Profile updated successfully",
      data: JSON.parse(JSON.stringify(updatedUser)),
    };
  } catch (error) {
    console.error("Error updating user data:", error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to update profile",
    };
  }
}

export async function uploadRegistrationPhoto(file: File) {
  try {
    console.log("Uploading registration photo:", file.name);

    const fileUrl = await uploadToS3(file);

    if (!fileUrl) {
      return {
        success: false,
        message: "Failed to upload photo to S3",
      };
    }

    console.log("Registration photo uploaded:", fileUrl);

    return {
      success: true,
      message: "Photo uploaded successfully",
      imageUrl: fileUrl,
    };
  } catch (error) {
    console.error("Error uploading registration photo:", error);
    return {
      success: false,
      message: "Failed to upload photo",
      details: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function uploadProfilePhoto(file: File) {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not authenticated" };
    }

    console.log("Uploading profile photo:", file.name);

    // Use your existing uploadToS3 function
    const fileUrl = await uploadToS3(file);

    if (!fileUrl) {
      return {
        success: false,
        message: "Failed to upload photo to S3",
      };
    }

    console.log("Photo uploaded successfully:", fileUrl);

    // Update user's profile photo
    const updatedUser = await User.findOneAndUpdate(
      { email: userEmail },
      {
        $set: {
          photos: { imageUrl: fileUrl },
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return {
        success: false,
        message: "User not found",
      };
    }

    // Only revalidate if update was successful
    try {
      revalidatePath("/settings");
    } catch (revalidateError) {
      // Log but don't fail the request if revalidation fails
      console.warn("Failed to revalidate settings path:", revalidateError);
    }

    return {
      success: true,
      message: "Profile photo updated successfully",
      imageUrl: fileUrl,
    };
  } catch (error) {
    console.error("Error uploading profile photo:", error);
    return {
      success: false,
      message: "Failed to upload profile photo",
      details: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export interface ReferralUser {
  useSurgeReferralLink: string;
}
export interface ReferralUser {
  sponsorID: string; // Only the sponsor ID extracted from the link
}
export async function getUsersWithReferrals(): Promise<{
  success: boolean;
  data: ReferralUser[];
  message: string;
}> {
  try {
    await connectDB();
    const users = await User.find({
      useSurgeReferralLink: {
        $exists: true,
        $ne: "",
      },
    }).select("-_id useSurgeReferralLink");
console.log("users", users);

    // Extract sponsorID from the referral link
    const formattedUsers = users
      .map((user: any) => {
        const referralLink = user.useSurgeReferralLink || "";

        // Extract sponsorID from URL like: https://usesurge.com/?sponsorID=NaymurWeb
        try {
          const url = new URL(referralLink);
          const sponsorID = url.searchParams.get("sponsorID");

          if (sponsorID) {
            return { sponsorID };
          }
          return null;
        } catch (error) {
          // If URL parsing fails, try simple split method
          const match = referralLink.match(/sponsorID=([^&]+)/);
          if (match && match[1]) {
            return { sponsorID: match[1] };
          }
          return null;
        }
      })
      .filter((user): user is ReferralUser => user !== null); // Remove null values

    return {
      success: true,
      data: formattedUsers,
      message: "Users with referrals fetched successfully",
    };
  } catch (error) {
    console.error("Error fetching users with referrals:", error);
    return {
      success: false,
      data: [],
      message: "Failed to fetch users with referral links",
    };
  }
}
