"use server";

import { connectDB } from "@/lib/mongodb";
import { auth, currentUser } from "@clerk/nextjs/server";
import Detail from "@/model/details";
import { Product } from "@/model/product/product";
import User from "@/model/user";
import { Activity } from "@/model/activity";
import Opportunity from "@/model/task/oppurtunity";
import Lead from "@/model/task/lead";
import { CompanyNews } from "@/model/company-news";

export async function getDashboardData() {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({
      email: loginUser.emailAddresses[0]?.emailAddress!,
    }).select(
      "-_id email phone photos firstName lastName userType cleanedUserData"
    );
    console.log("User Email:", userEmail);

    const getActivityData = await Activity.find({
      email: userEmail,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Enrich activity data with project company names
    const enrichedActivityData = await Promise.all(
      getActivityData.map(async (activity: any) => {
        if (activity.productId) {
          const product = await Product.findOne({ productID: activity.productId })
            .populate({
              path: "detailId",
              model: Detail,
              select: "contactDetails.companyName"
            })
            .lean();

          return {
            ...activity,
            companyName: (product as any)?.detailId?.contactDetails?.companyName || "Project"
          };
        }
        return activity;
      })
    );

    // Determine user role for project filtering
    const dbUser = await User.findOne({ email: userEmail });
    const dbRole = typeof dbUser?.userType === "string" ? dbUser.userType.toLowerCase() : undefined;
    const clerkRole =
      typeof (loginUser as any)?.publicMetadata?.role === "string"
        ? ((loginUser as any).publicMetadata.role as string).toLowerCase()
        : undefined;
    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isAdminEmail = userEmail ? adminEmails.includes(userEmail.toLowerCase()) : false;

    const isAdmin = dbRole === "admin" || clerkRole === "admin" || isAdminEmail;
    const isMentor = dbRole === "mentor" || dbRole === "mentor_seller";

    // Build project filter based on user role
    let productIds: string[] = [];

    if (isAdmin) {
      const allProducts = await Product.find({}).select("productID").lean();
      productIds = allProducts.map(p => p.productID);
    } else if (isMentor && userEmail) {
      const strategistProducts = await Product.find({ userEmail }).select("productID").lean();
      const strategistProductIds = strategistProducts.map(p => p.productID);

      const mentorLeads = await Lead.find({
        "mentor.mentorId": userEmail
      }).select("projectId").lean();

      const mentorProductIds = mentorLeads.map(lead => lead.projectId).filter(Boolean);

      productIds = [...new Set([...strategistProductIds, ...mentorProductIds])];
    } else {
      const userProducts = await Product.find({ userEmail }).select("productID").lean();
      productIds = userProducts.map(p => p.productID);
    }

    const query = productIds.length > 0 ? { productID: { $in: productIds } } : { productID: "__NO_MATCH__" };

    // Fetch top 3 most recently updated active projects
    // Exclude draft, lost, and abandoned statuses
    const activeStatuses = [
      "lead", "opportunity", "quick-quoted",
      "final-proposal", "allocating-partners", "site-assessment",
      "final-contract", "engineering-permitting", "installation", "pto"
    ];

    const recentProjects = await Product.find({
      ...query,
      "statusData.statusType": { $in: activeStatuses }
    })
      .sort({ updatedAt: -1 })
      .limit(3)
      .populate({
        path: "detailId",
        model: Detail,
        select: "contactDetails.companyName contactDetails.contact organizationDetails"
      })
      .populate({
        path: "userId",
        model: User,
        select: "email firstName lastName photos"
      })
      .lean();

    // Fetch system size and other opportunity data for each project
    const projectsWithData = await Promise.all(
      recentProjects.map(async (project: any) => {
        const opportunityData = await Opportunity.findOne({
          projectId: project.productID,
        }).select("quickQuoteGenerated.systemSize").lean();

        return {
          ...project,
          systemSize: (opportunityData as any)?.quickQuoteGenerated?.systemSize,
          updatedAt: project.updatedAt
        };
      })
    );

    // Fetch active company news
    const currentDate = new Date();
    const activeNews = await CompanyNews.find({
      isActive: true,
      startDate: { $lte: currentDate },
      endDate: { $gte: currentDate },
    })
      .sort({ createdAt: -1 })
      .lean();

    const cleanedActivityData = JSON.parse(JSON.stringify(enrichedActivityData));
    const cleanedUserData = JSON.parse(JSON.stringify(user));
    const cleanedProjects = JSON.parse(JSON.stringify(projectsWithData));
    const cleanedNews = JSON.parse(JSON.stringify(activeNews));

    return {
      success: true,
      data: {
        activityData: cleanedActivityData,
        userData: cleanedUserData,
        recentProjects: cleanedProjects,
        companyNews: cleanedNews
      },
      message: "get pipelineFormData successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}
