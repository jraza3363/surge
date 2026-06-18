"use server";

import { connectDB } from "@/lib/mongodb";
import Message from "@/model/messages";
import { Product } from "@/model/product/product";
import User from "@/model/user";
import { auth, currentUser } from "@clerk/nextjs/server";
import { CreateActivity } from "./activity";
import { v4 as uuidv4 } from "uuid";

export async function addNewMessage(product_Id: string, replytext: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }
    // console.log(product_Id);

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    // console.log("User Email:", userEmail);

    // Check if product exists in the Products collection
    const isUser = await User.findOne({ email: userEmail });
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }
    const sanitizedProductId = product_Id?.split("-")[0];
    console.log("sanitizedProductId", sanitizedProductId);

    const uniquePart = uuidv4().replace(/-/g, "").substring(0, 8);
    const messageUniqueId = `${sanitizedProductId}-${uniquePart}`;

    await Message.create({
      userId: isUser?._id,
      messageId: messageUniqueId,
      productID: isProduct?.productID,
      replyContent: replytext,
    });

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "message",
      operation: "create",
      productId: product_Id,
      customMessage: `Message sent successfully`,
    });

    return { success: true };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function getAllMesssages(product_Id: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }
    console.log(product_Id);

    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    const getMessages = await Message.find({
      productID: isProduct?.productID,
    })
      .populate({
        path: "userId",
        model: User,
        select: "photos firstName email -_id phone",
      })
      .sort({ createdAt: -1 });
    const cleanedProduct = JSON.parse(JSON.stringify(getMessages));

    return { success: true, data: cleanedProduct };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function addReaction(messageId: string, emoji: string) {
  try {
    await connectDB();
    const { userId } = await auth();
    if (!userId) return { success: false, message: "User not found" };

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    const isUser = await User.findOne({ email: userEmail });

    if (!isUser) return { success: false, message: "User not found" };

    await Message.updateOne(
      { messageId: messageId },
      {
        $pull: { reactions: { userId: isUser._id } },
      }
    );

    await Message.updateOne(
      { messageId: messageId },
      {
        $push: { reactions: { userId: isUser._id, content: emoji } },
      }
    );

    return { success: true };
  } catch (err) {
    console.error("Error adding reaction:", err);
    return { success: false, message: "Failed to add reaction" };
  }
}

export async function removeReaction(messageId: string) {
  try {
    await connectDB();
    const { userId } = await auth();
    if (!userId) return { success: false, message: "User not found" };

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    const isUser = await User.findOne({ email: userEmail });

    if (!isUser) return { success: false, message: "User not found" };

    await Message.updateOne(
      { messageId: messageId },
      { $pull: { reactions: { userId: isUser._id } } }
    );

    return { success: true };
  } catch (err) {
    console.error("Error removing reaction:", err);
    return { success: false, message: "Failed to remove reaction" };
  }
}
