import { connectDB } from "@/lib/mongodb";
import Detail from "@/model/details";
import DocumentModel from "@/model/documents";
import Photo from "@/model/photos";
import { Product } from "@/model/product/product";
import { SubTask } from "@/model/subtasks";
import Opportunity from "@/model/task/oppurtunity";
import Lead from "@/model/task/lead";
import User from "@/model/user";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    // Determine if current user is admin; admins see all projects, others see only their own
    const dbUser = await User.findOne({ email: userEmail });
    const dbRole = typeof dbUser?.userType === "string" ? dbUser.userType.toLowerCase() : undefined;
    // Fallbacks: Clerk publicMetadata role and env-configured admin emails
    const clerkRole =
      typeof (user as any)?.publicMetadata?.role === "string"
        ? ((user as any).publicMetadata.role as string).toLowerCase()
        : undefined;
    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isAdminEmail = userEmail ? adminEmails.includes(userEmail.toLowerCase()) : false;

    const isAdmin = dbRole === "admin" || clerkRole === "admin" || isAdminEmail;
    
    // Check if user is a mentor (mentor or mentor_seller)
    const isMentor = dbRole === "mentor" || dbRole === "mentor_seller";

    console.log("[/api/product/get] email:", userEmail, "dbRole:", dbRole, "clerkRole:", clerkRole, "isAdminEmail:", isAdminEmail, "isAdmin:", isAdmin, "isMentor:", isMentor);

    let productIds: string[] = [];
    
    if (isAdmin) {
      // Admin sees all projects - no filter needed
      const allProducts = await Product.find({}).select("productID").lean();
      productIds = allProducts.map(p => p.productID);
    } else if (isMentor && userEmail) {
      // Mentor sees:
      // 1. Projects where they are the strategist (userEmail matches)
      // 2. Projects where they are assigned as mentor (Lead.mentor.mentorId matches their email)
      
      // Get strategist projects
      const strategistProducts = await Product.find({ userEmail }).select("productID").lean();
      const strategistProductIds = strategistProducts.map(p => p.productID);
      
      // Get mentor projects - find Leads where mentor.mentorId matches user's email
      // Note: mentor.mentorId is stored as email (see mentor-selection-form.tsx line 73)
      const mentorLeads = await Lead.find({
        "mentor.mentorId": userEmail
      }).select("projectId").lean();
      
      const mentorProductIds = mentorLeads.map(lead => lead.projectId).filter(Boolean);
      
      // Combine and deduplicate
      productIds = [...new Set([...strategistProductIds, ...mentorProductIds])];
    } else {
      // Regular user (strategist/seller) - only their own projects
      const userProducts = await Product.find({ userEmail }).select("productID").lean();
      productIds = userProducts.map(p => p.productID);
    }

    // Build query based on productIds
    const query = productIds.length > 0 ? { productID: { $in: productIds } } : { productID: "__NO_MATCH__" };

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .populate({
        path: "detailId",
        model: Detail,
        select:
          "contactDetails.companyName contactDetails.contact organizationDetails productDetails.annualUsage",
      })
      .populate({
        path: "documentId",
        model: DocumentModel,
        select: "-_id productID utilityBills",
      })
      .populate({
        path: "photoId",
        model: Photo,
        select: "-_id photos productID",
      })
      .populate({
        path: "userId",
        model: User,
        select: "-_id email phone photos",
      })
      .populate({
        path: "subTaskId.userId",
        model: User,
        select: "-_id email firstName photos",
      })
      .populate({
        path: "subTaskId",
        model: SubTask,
        select: "-_id subTaskId title",
      });

    const updatedProducts = await Promise.all(
      products.map(async (product) => {
        const opportunityData = await Opportunity.find({
          projectId: product?.productID,
        });

        const opportunity = opportunityData.find(
          (opp) => opp.projectId === product.productID
        );

        return {
          ...product.toObject(), // Ensure you convert Mongoose Document to plain object
          systemSize: opportunity?.quickQuoteGenerated?.systemSize,
          grossSystemCost: opportunity?.quickQuoteGenerated?.grossSystemCost,
          netSystemCost: opportunity?.quickQuoteGenerated?.netSystemCost,
        };
      })
    );

    console.log("[/api/product/get] query:", JSON.stringify(query), "count:", products.length);

    if (!products) {
      return new Response(JSON.stringify({ message: "No products found" }));
    }
    // console.log(prod);

    return NextResponse.json(
      {
        message: "projects data got successfully!",
        data: updatedProducts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "failed to get data from DB" },
      { status: 500 }
    );
  }
}
