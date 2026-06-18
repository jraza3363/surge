"use server";

import { connectDB } from "@/lib/mongodb";
import { currentUser } from "@clerk/nextjs/server";
import Notes from "@/model/notes";
import { CreateActivity } from "./activity";
import Status from "@/model/status-model";
import { Product } from "@/model/product/product";
import Detail from "@/model/details";

export async function saveNotes(
  projectId: string,
  notesData: {
    projectNotes: string;
    internalNotes?: string;
  }
) {
  try {
    await connectDB();
    const user = await currentUser();

    if (!user) {
      return { success: false, message: "User not found" };
    }

    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    // Upsert notes document
    const result = await Notes.findOneAndUpdate(
      { projectId },
      {
        $set: {
          projectNotes: notesData.projectNotes,
          internalNotes: notesData.internalNotes ?? "",
          lastUpdated: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    const updatePayload: Record<string, any> = {
      "notes.projectNotes": notesData.projectNotes,
      "notes.lastUpdated": new Date(),
    };

    if (typeof notesData.internalNotes === "string") {
      updatePayload["notes.internalNotes"] = notesData.internalNotes;
    }

    await Detail.findOneAndUpdate(
      { productID: projectId },
      {
        $set: updatePayload,
        $setOnInsert: { productID: projectId },
      },
      { upsert: true }
    );

    await CreateActivity(userEmail, user?.firstName!, {
      messageType: "notes",
      operation: "update",
      productId: projectId,
      customMessage: `Notes updated for ${projectId}`,
    });

    const findStatusData = await Status.findOne({
      statusId: "lead",
    });

    await Product.findOneAndUpdate(
      { productID: projectId, userEmail },
      {
        $set: {
          statusData: {
            statusType: findStatusData?.statusId,
            statusId: findStatusData?._id,
          },
          isFormCompleted: true,
        },
      },
      { new: true, upsert: true }
    );

    return { 
      success: true, 
      message: "Notes saved successfully", 
    };
  } catch (error) {
    console.error("Error saving notes:", error);
    return { success: false, message: "Failed to save notes" };
  }
}

export async function getNotes(projectId: string) {
  try {
    await connectDB();

    const notes = await Notes.findOne({ projectId });

    return { success: true, data: notes };
  } catch (error) {
    console.error("Error fetching notes:", error);
    return { success: false, message: "Failed to fetch notes" };
  }
}
