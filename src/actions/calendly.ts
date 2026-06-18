"use server";

import { auth } from "@clerk/nextjs/server";
import User from "@/model/user";
import { Product } from "@/model/product/product";
import { connectDB } from "@/lib/mongodb";

export async function saveCalendlyLink(calendlyLink: string) {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw new Error("User not authenticated");
    }

    await connectDB();

    // Validate Calendly link format
    const calendlyRegex = /^https:\/\/calendly\.com\/[a-zA-Z0-9_-]+/;
    if (!calendlyRegex.test(calendlyLink)) {
      throw new Error("Invalid Calendly username. Please enter a valid Calendly username.");
    }

    const user = await User.findOneAndUpdate(
      { userId },
      { 
        calendlyLink,
        calendlyConnected: true 
      },
      { new: true, upsert: true }
    );

    if (!user) {
      throw new Error("Failed to save Calendly link");
    }

    return {
      success: true,
      message: "Calendly link saved successfully",
      calendlyLink: user.calendlyLink,
      calendlyConnected: user.calendlyConnected
    };
  } catch (error) {
    console.error("Error saving Calendly link:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to save Calendly link"
    };
  }
}

export async function getCalendlyLink(userId?: string) {
  try {
    let targetUserId = userId;
    
    if (!targetUserId) {
      const { userId: authUserId } = await auth();
      if (!authUserId) {
        throw new Error("User not authenticated");
      }
      targetUserId = authUserId;
    }

    await connectDB();

    const user = await User.findOne({ userId: targetUserId }).select('calendlyLink calendlyConnected');

    return {
      success: true,
      calendlyLink: user?.calendlyLink || null,
      calendlyConnected: user?.calendlyConnected || false
    };
  } catch (error) {
    console.error("Error fetching Calendly link:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch Calendly link"
    };
  }
}

export async function disconnectCalendly() {
  try {
    const { userId } = await auth();
    if (!userId) {
      throw new Error("User not authenticated");
    }

    await connectDB();

    await User.findOneAndUpdate(
      { userId },
      { 
        calendlyLink: null,
        calendlyConnected: false 
      }
    );

    return {
      success: true,
      message: "Calendly disconnected successfully"
    };
  } catch (error) {
    console.error("Error disconnecting Calendly:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to disconnect Calendly"
    };
  }
}

export async function getCalendlyLinkByProjectId(projectId: string) {
  try {
    await connectDB();

    // Get the project owner's user (Mongo) from the Product
    const product = await Product.findOne({ productID: projectId }).select("userId");

    if (!product?.userId) {
      throw new Error("Project owner not found on product");
    }

    // Look up the owner's Clerk userId from Users collection
    const owner = await User.findById(product.userId).select("userId");
    if (!owner?.userId) {
      throw new Error("Owner's Clerk userId not found");
    }

    return await getCalendlyLink(owner.userId);
  } catch (error) {
    console.error("Error fetching Calendly link by project ID:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to fetch Calendly link"
    };
  }
}
