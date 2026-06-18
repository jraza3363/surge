import { connectDB } from "@/lib/mongodb";
import { CompanyNews } from "@/model/company-news";
import User from "@/model/user";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

// Helper function to check if user is admin
async function isAdmin(userEmail: string) {
  const dbUser = await User.findOne({ email: userEmail });
  const dbRole = typeof dbUser?.userType === "string" ? dbUser.userType.toLowerCase() : undefined;

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const isAdminEmail = userEmail ? adminEmails.includes(userEmail.toLowerCase()) : false;

  return dbRole === "admin" || isAdminEmail;
}

// GET - Get all company news (or active news for non-admins)
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return NextResponse.json({ error: "User email not found" }, { status: 401 });
    }

    const isAdminUser = await isAdmin(userEmail);
    const currentDate = new Date();

    // Admins see all news, users only see active news within date range
    const query = isAdminUser
      ? {}
      : {
          isActive: true,
          startDate: { $lte: currentDate },
          endDate: { $gte: currentDate },
        };

    const news = await CompanyNews.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json(
      {
        message: "Company news fetched successfully",
        data: JSON.parse(JSON.stringify(news)),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching company news:", error);
    return NextResponse.json(
      { error: "Failed to fetch company news" },
      { status: 500 }
    );
  }
}

// POST - Create new company news (admin only)
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return NextResponse.json({ error: "User email not found" }, { status: 401 });
    }

    const isAdminUser = await isAdmin(userEmail);
    if (!isAdminUser) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { headline, description, imageUrl, linkUrl, startDate, endDate, isActive } = body;

    if (!headline || !description || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Headline, description, start date, and end date are required" },
        { status: 400 }
      );
    }

    const news = await CompanyNews.create({
      headline,
      description,
      imageUrl,
      linkUrl,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      isActive: isActive !== undefined ? isActive : true,
      createdBy: userEmail,
    });

    return NextResponse.json(
      {
        message: "Company news created successfully",
        data: JSON.parse(JSON.stringify(news)),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating company news:", error);
    return NextResponse.json(
      { error: "Failed to create company news" },
      { status: 500 }
    );
  }
}

// PUT - Update company news (admin only)
export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return NextResponse.json({ error: "User email not found" }, { status: 401 });
    }

    const isAdminUser = await isAdmin(userEmail);
    if (!isAdminUser) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { id, headline, description, imageUrl, linkUrl, startDate, endDate, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: "News ID is required" }, { status: 400 });
    }

    const updateData: any = {};
    if (headline !== undefined) updateData.headline = headline;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (linkUrl !== undefined) updateData.linkUrl = linkUrl;
    if (startDate !== undefined) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = new Date(endDate);
    if (isActive !== undefined) updateData.isActive = isActive;

    const news = await CompanyNews.findByIdAndUpdate(id, updateData, { new: true });

    if (!news) {
      return NextResponse.json({ error: "News not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Company news updated successfully",
        data: JSON.parse(JSON.stringify(news)),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating company news:", error);
    return NextResponse.json(
      { error: "Failed to update company news" },
      { status: 500 }
    );
  }
}

// DELETE - Delete company news (admin only)
export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return NextResponse.json({ error: "User email not found" }, { status: 401 });
    }

    const isAdminUser = await isAdmin(userEmail);
    if (!isAdminUser) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "News ID is required" }, { status: 400 });
    }

    const news = await CompanyNews.findByIdAndDelete(id);

    if (!news) {
      return NextResponse.json({ error: "News not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Company news deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting company news:", error);
    return NextResponse.json(
      { error: "Failed to delete company news" },
      { status: 500 }
    );
  }
}
