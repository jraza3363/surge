"use server";

import { connectDB } from "@/lib/mongodb";
import User from "@/model/user";

export async function handleEmailLogin(
  email: string,
  uid: string,
  opt: object
) {
  try {
    await connectDB();
    console.log("opts", opt);

    // Find or create user
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        email,
        userType: "mentor",
        userId: uid,
        ...opt,
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Email DB error:", error);
    throw new Error("Failed to send data to DB");
  }
}
