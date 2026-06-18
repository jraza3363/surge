"use server";

import { connectDB } from "@/lib/mongodb";
import { currentUser } from "@clerk/nextjs/server";
import Opportunity from "@/model/task/oppurtunity";
import { CreateActivity } from "./activity";

export async function saveFinancialDetails(
  projectId: string,
  financialData: {
    systemSizeKw: number;
    pricePerWatt: number;
    markupPerWatt: number;
    totalCost: number;
    totalIncentives: number;
    netCost: number;
    commissionSplit: string;
    loiStake: number;
    depositTenPercent: number;
    m1FiftyPercent: number;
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

    // Check if opportunity exists
    const existingOpportunity = await Opportunity.findOne({ projectId });

    if (!existingOpportunity) {
      return { success: false, message: "Opportunity not found" };
    }

    // Update the quickQuoteGenerated data with new financial details
    await Opportunity.updateOne(
      { projectId },
      {
        $set: {
          "quickQuoteGenerated.systemSize": financialData.systemSizeKw,
          "quickQuoteGenerated.pricePerWatt": financialData.pricePerWatt,
          "quickQuoteGenerated.surgeMarkup": financialData.markupPerWatt,
          "quickQuoteGenerated.grossSystemCost": financialData.totalCost,
          "quickQuoteGenerated.incentiveAmount": financialData.totalIncentives,
          "quickQuoteGenerated.netSystemCost": financialData.netCost,
          "quickQuoteGenerated.commissionSplit": financialData.commissionSplit,
          "quickQuoteGenerated.depositAmount": financialData.depositTenPercent,
          "quickQuoteGenerated.sponsorPayout": financialData.loiStake,
          "quickQuoteGenerated.sellerCommission": financialData.m1FiftyPercent,
        },
      }
    );

    // Create activity log
    await CreateActivity(userEmail, user?.firstName!, {
      messageType: "opportunity",
      operation: "update",
      productId: projectId,
      customMessage: `Financial details updated for ${projectId}`,
    });

    console.log(`[FinancialDetails] Updated financial details for project: ${projectId}`);

    return { success: true, message: "Financial details updated successfully" };
  } catch (error) {
    console.error("Error updating financial details:", error);
    return { success: false, message: "Failed to update financial details" };
  }
}
