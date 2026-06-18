"use server";

import { connectDB } from "@/lib/mongodb";
import { Activity, IActivity } from "@/model/activity";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import { Types } from "mongoose";

export async function CreateActivity(
  userEmail: string,
  userName: string,
  options: {
    messageType:
      | "project"
      | "docuseal"
      | "engeneering-permitting"
      | "message"
      | "stripe"
      | "installation"
      | "final-contract"
      | "detail"
      | "final-proposal"
      | "pto"
      | "site-assessment"
      | "photo"
      | "document"
      | "quick-quoted"
      | "lead"
      | "notes"
      | "allocating-partner"
      | "opportunity"
      | "email-service"
      | "financial"
      | "other";
    operation?: "create" | "update" | "delete" | "send" | "scheduled";
    status?: string;
    customMessage?: string;
    productId?: string;
    detailId?: Types.ObjectId;
    photoId?: Types.ObjectId;
    documentId?: Types.ObjectId;
    financialId?: Types.ObjectId;
  }
) {
  let message = "";

  if (options.customMessage) {
    message = options.customMessage;
  } else {
    switch (options.operation) {
      case "create":
        message = `${options.messageType} created successfully`;
        break;
      case "update":
        message = `${options.messageType} updated successfully`;
        break;
      case "delete":
        message = `${options.messageType} deleted successfully`;
        break;
      case "send":
        message = `${options.messageType} sent successfully`;
        break;
      default:
        message = `${options.messageType} action performed`;
    }
  }

  const activity: IActivity = {
    email: userEmail,
    userName: userName || "User",
    messageData: {
      messageType: options.messageType,
      message,
    },
    status: options.status || options.operation || "update",
    productId: options.productId,
    detailId: options.detailId,
    photoId: options.photoId,
    documentId: options.documentId,
    financialId: options.financialId,
  };

  return Activity.create(activity);
}

export async function getActivityData(productId: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    const getActivityData = await Activity.find({
      email: userEmail,
      productId,
    });

    const cleanedActivityData = JSON.parse(JSON.stringify(getActivityData));

    return {
      success: true,
      data: { activityData: cleanedActivityData },
      message: "get activityData successfully",
    };
  } catch (error) {
    console.error("Error getting activityData :", error);
    return { success: false, message: "Failed to get activityData" };
  }
}
