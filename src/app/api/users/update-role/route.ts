import { NextResponse } from "next/server";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";

export async function PUT(request: NextRequest) {
  try {
    const user = await currentUser();

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { newRole } = await request.json();

    if (!newRole) {
      return NextResponse.json(
        { error: "New role is required" },
        { status: 400 }
      );
    }

    // First try to find the user
    let dbUser = await User.findOne({ userId: user.id });

    if (!dbUser) {
      // If user doesn't exist, create a new one
      dbUser = await User.create({
        userId: user.id,
        email: user.emailAddresses[0]?.emailAddress,
        role: newRole,
      });
    } else {
      // If user exists, update their role
      dbUser = await User.findOneAndUpdate(
        { userId: user.id },
        { role: newRole },
        { new: true }
      );
    }

    return NextResponse.json({
      message: "Role updated successfully",
      user: dbUser,
    });
  } catch (error) {
    console.error("Error updating user role:", error);
    return NextResponse.json(
      { error: "Failed to update user role" },
      { status: 500 }
    );
  }
}
