"use server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/model/product/product";
import Opportunity from "@/model/task/oppurtunity";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

import User from "@/model/user";
import { auth, currentUser } from "@clerk/nextjs/server";
import Detail from "@/model/details";
import QuickQuoted from "@/model/task/quick-quoated";
import SiteAssessment from "@/model/task/site-assestment";
import { SubTask } from "@/model/subtasks";
import { CreateActivity } from "./activity";
import Lead from "@/model/task/lead";

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function uploadToS3(file: File) {
  try {
    // Convert the File to a buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    const fileName = `${Date.now()}-${file.name}`;

    const params = {
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: fileName,
      Body: buffer,
      ContentType: file.type || "application/octet-stream",
    };

    await s3.send(new PutObjectCommand(params));
    console.log("filename", fileName);

    // return `https://d2z82lxefpg8ey.cloudfront.net/${fileName}`;
    return `https://dq5rn3wzuzija.cloudfront.net/${fileName}`;
  } catch (error) {
    console.error("Error in uploadToS3:", error);
    throw error;
  }
}

export async function updateUtitliBillAnalyzed(product_Id: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({ email: userEmail });

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    // Update mentor in the Product document
    await Opportunity.create({
      projectId: product_Id,
      utilityBill: true,
      status: "in_progress",
    });
    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "opportunity",
      operation: "update",
      productId: product_Id,
      customMessage: `Utility Bill Task updated successfully`,
    });
    return { success: true, message: "Utility Bill Task updated successfully" };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function preliminaryDesignTask(
  product_Id: string,
  isComplete: boolean
) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({ email: userEmail });

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    // Update mentor in the Product document
    await Opportunity.findOneAndUpdate(
      { projectId: product_Id }, // Match by this field
      { $set: { preliminaryDesign: isComplete, preliminaryDesignCompletedAt: new Date() } }, // Update this field
      { upsert: true } // Create a new doc if none is found
    );
    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "opportunity",
      operation: "update",
      productId: product_Id,
      customMessage: `Preliminary Design Task updated successfully`,
    });
    return {
      success: true,
      message: "Preliminary Design Task updated successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function quickQuoteGenerated(
  product_id: string,
  uploadData: any[],
  data: {
    systemSize: string;
    pricePerWatt: string;
    surgeMarkup: string;
    incentiveAmount: string;
    commissionSplit: string;
  }
) {
  try {
    // console.log('[QuickQuote] quickQuoteGenerated called for product:', product_id);
    // console.log('[QuickQuote] Upload data:', uploadData);
    // console.log('[QuickQuote] Form data:', data);
    await connectDB();
    // const { userId } = await auth();

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    if (!userEmail) {
      console.warn("[QuickQuote] No userId found. Aborting.");
      return { success: false, message: "User not found" };
    }
    console.log("upload data fast", uploadData);
    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    const commissionSplitOptions = {
      "25/75": { ES: 0.25, MS: 0.75 },
      "50/50": { ES: 0.5, MS: 0.5 },
      "75/25": { ES: 0.75, MS: 0.25 },
    } as const;

    const uploadCompleteData: {
      url?: string;
      size: number;
      type: string;
      name: string;
    }[] = [];

    type CommissionSplitKey = keyof typeof commissionSplitOptions;

    for (const data of uploadData) {
      const { fileType, files } = data;
      for (const file of files) {
        // console.log("files", file.file);

        const fileUrl = await uploadToS3(file.file); // Upload file to S3

        uploadCompleteData.push({
          url: fileUrl,
          size: file.file.size,
          type: file.file.type,
          name: file.file.name,
        });
      }
    }

    if (uploadCompleteData.length > 0) {
      const systemSize = Number(data.systemSize);
      const pricePerWatt = Number(data.pricePerWatt);
      const surgeMarkupPerWatt = Number(data.surgeMarkup);
      const totalIncentiveAmount = Number(data.incentiveAmount);
      const commissionSplit: CommissionSplitKey =
        data.commissionSplit as CommissionSplitKey;

      const grossSystemCost = systemSize * 1000 * pricePerWatt;
      const surgeMargin = systemSize * 1000 * surgeMarkupPerWatt;
      const netSystemCost = grossSystemCost - totalIncentiveAmount;
      const sponsorPayout = surgeMargin * 0.1;

      let surgeProfit = 0;
      if (systemSize < 500) {
        surgeProfit = surgeMargin * 0.2;
      } else if (Number(data.systemSize) < 1000) {
        surgeProfit = surgeMargin * 0.25;
      } else if (Number(data.systemSize) < 1500) {
        surgeProfit = surgeMargin * 0.3;
      } else if (Number(data.systemSize) < 2000) {
        surgeProfit = surgeMargin * 0.35;
      } else {
        surgeProfit = surgeMargin * 0.4;
      }

      const totalCommissionPayouts = surgeMargin - sponsorPayout - surgeProfit;
      const sellerCommission =
        totalCommissionPayouts *
        commissionSplitOptions[commissionSplit as CommissionSplitKey].ES;

      const mentorCommission =
        totalCommissionPayouts *
        commissionSplitOptions[commissionSplit as CommissionSplitKey].MS;

      let depositAmount = 0;
      if (systemSize < 100) {
        depositAmount = 1000;
      } else if (systemSize < 250) {
        depositAmount = 2500;
      } else {
        depositAmount = 5000;
      }

      await Opportunity.updateOne(
        { projectId: product_id },
        {
          $set: {
            quickQuoteGenerated: {
              proposalData: uploadCompleteData,
              systemSize: systemSize,
              pricePerWatt: pricePerWatt,
              surgeMarkup: surgeMarkupPerWatt,
              incentiveAmount: totalIncentiveAmount,
              commissionSplit: commissionSplit,
              grossSystemCost,
              surgeMargin,
              netSystemCost,
              sponsorPayout,
              surgeProfit,
              totalCommissionPayouts,
              sellerCommission,
              mentorCommission,
              depositAmount,
              completed: true,
            },
          },
        },
        { upsert: true }
      );
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "opportunity",
        operation: "update",
        productId: product_id,
        customMessage: `Quick quote generated for ${product_id}`,
      });
      console.log("[QuickQuote] Calculated financials:", {
        systemSize,
        pricePerWatt,
        surgeMarkupPerWatt,
        totalIncentiveAmount,
        commissionSplit,
        grossSystemCost,
        surgeMargin,
        netSystemCost,
        sponsorPayout,
        surgeProfit,
        totalCommissionPayouts,
        sellerCommission,
        mentorCommission,
        depositAmount,
      });
      console.log(
        "[QuickQuote] Quick quote saved to DB for product:",
        product_id
      );

      // Send proposal ready email to seller and mentor
      try {
        const detail = await Detail.findOne({ productID: product_id });
        // const Lead = await import('@/model/task/lead').then(m => m.default);
        // const Product = await import('@/model/product/product').then(m => m.Product);
        // const User = await import('@/model/user').then(m => m.default);
        const leadDoc = await Lead.findOne({ projectId: product_id });
        const productDoc = await Product.findOne({ productID: product_id });
        let sellerEmail = undefined;
        let sellerName = "Seller";
        if (productDoc) {
          let sellerUser = null;
          if (productDoc.userId) {
            sellerUser = await User.findById(productDoc.userId);
          } else if (productDoc.userEmail) {
            sellerUser = await User.findOne({ email: productDoc.userEmail });
          }
          if (sellerUser) {
            sellerEmail = sellerUser.email;
            sellerName =
              (sellerUser.firstName || "") + " " + (sellerUser.lastName || "");
          }
        }
        const mentorEmail = leadDoc?.mentor?.mentorId;
        const mentorName = leadDoc?.mentor?.mentorName || "Mentor";
        const projectName = detail?.contactDetails?.companyName || "Project";
        const EmailService = await import("@/services/email.service").then(
          (m) => m.EmailService
        );
        console.log(
          "[QuickQuote] Attempting to send proposal ready email to",
          sellerEmail,
          "and",
          mentorEmail,
          "for project",
          product_id
        );
        if (sellerEmail && mentorEmail) {
          await EmailService.sendQuickQuoteReady({
            sellerEmail,
            mentorEmail,
            sellerName,
            mentorName,
            projectName,
            projectId: product_id,
          });
          await CreateActivity(userEmail!, user?.firstName!, {
            messageType: "email-service",
            operation: "send",
            productId: product_id,
            customMessage: `Proposal ready email sent to seller and mentor for ${product_id}`,
          });
          console.log(
            "[QuickQuote] Proposal ready email sent to seller and mentor."
          );
        } else {
          console.warn(
            "[QuickQuote] Missing seller or mentor email, email not sent.",
            { sellerEmail, mentorEmail }
          );
        }
      } catch (err) {
        console.error("[QuickQuote] Failed to send proposal ready email:", err);
      }
    }

    return { success: true, message: `Added successfully` };
  } catch (error) {
    console.error("[QuickQuote] Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function addProductDetails(
  product_id: string,
  data: {
    panel: string;
    inverter: string;
    storage: string;
    racking: string;
    evCharger: string;
    ems: string;
  }
) {
  try {
    await connectDB();

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    const isProduct = await Product.findOne({ productID: product_id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    const { panel, inverter, storage, racking, evCharger, ems } = data;

    await Opportunity.updateOne(
      { projectId: product_id },
      {
        $set: {
          productDetails: {
            panel,
            inverter,
            storage,
            racking,
            evCharger,
            ems,
          },
        },
      },
      { upsert: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "opportunity",
      operation: "update",
      productId: product_id,
      customMessage: `Project details updated successfully`,
    });

    return { success: true, message: "Project details updated successfully" };
  } catch (error) {
    console.error("Error updating project details:", error);
    return { success: false, message: "Failed to update project details" };
  }
}
export async function addRoofAndEpcDetails(
  product_id: string,
  data: {
    epcCandidateValue: string[];
    roofCandidate: string;
    otherRoofName: string;
    otherRoofEmail: string;
    otherRoofPhone: string;
  },
  isAdjustments?: boolean,
  stage?: string
) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }

    const getUser = await currentUser();
    const userEmail = getUser?.emailAddresses[0]?.emailAddress;
    // Check if the product exists in the Opportunity collection
    const isProduct = await Opportunity.findOne({ projectId: product_id });

    if (!isProduct) {
      return { success: false, message: "Opportunity not found" };
    }

    const getOpportunityRes = await Opportunity.findOneAndUpdate(
      { projectId: product_id },
      {
        $set: {
          roofAndEpcDetails: {
            epcCandidateValue: data.epcCandidateValue,
            roofCandidate: data.roofCandidate,
            otherRoofName: data.otherRoofName,
            otherRoofEmail: data.otherRoofEmail,
            otherRoofPhone: data.otherRoofPhone,
          },
          status: "completed",
        },
      },
      { upsert: true }
    );
    const getSubTask = await SubTask.findOne({
      subTaskId: "quick-quoted",
    });

    await Product.findOneAndUpdate(
      {
        productID: product_id,
      },
      {
        $set: {
          statusData: {
            statusType: getSubTask?.subTaskId,
            statusId: getSubTask?._id,
          },
        },
        $addToSet: {
          subTaskId: getOpportunityRes?._id,
        },
      },
      { upsert: true }
    );
    await CreateActivity(userEmail!, getUser?.firstName!, {
      messageType: "opportunity",
      operation: "update",
      productId: product_id,
      customMessage: `Roof and EPC details updated successfully`,
    });
    if (isAdjustments) {
      if (stage === "quick-quoted") {
        const getQuickQuotedRes = await QuickQuoted.findOneAndUpdate(
          { projectId: product_id },
          {
            status: "completed",
            adjustmentCompleted: true,
          }
        );
        await CreateActivity(userEmail!, getUser?.firstName!, {
          messageType: "opportunity",
          operation: "update",
          productId: product_id,
          customMessage: `Quick quoted adjustments completed successfully`,
        });
        const getSubTask = await SubTask.findOne({
          subTaskId: "final-proposal",
        });

        await Product.findOneAndUpdate(
          {
            productID: product_id,
          },
          {
            $set: {
              statusData: {
                statusType: getSubTask?.subTaskId,
                statusId: getSubTask?._id,
              },
            },
            $addToSet: {
              subTaskId: getQuickQuotedRes?._id,
            },
          },
          { upsert: true }
        );
        await CreateActivity(userEmail!, getUser?.firstName!, {
          messageType: "opportunity",
          operation: "update",
          productId: product_id,
          customMessage: `Final proposal adjustments completed successfully`,
        });
      }

      if (stage === "site-assessment") {
        const getSiteAssessmentRes = await SiteAssessment.findOneAndUpdate(
          { projectId: product_id },
          {
            status: "completed",
            adjustmentCompleted: true,
          }
        );
        await CreateActivity(userEmail!, getUser?.firstName!, {
          messageType: "opportunity",
          operation: "update",
          productId: product_id,
          customMessage: `Site assessment adjustments completed successfully`,
        });
        const getSubTask = await SubTask.findOne({
          subTaskId: "final-contract",
        });

        await Product.findOneAndUpdate(
          {
            productID: product_id,
          },
          {
            $set: {
              statusData: {
                statusType: getSubTask?.subTaskId,
                statusId: getSubTask?._id,
              },
            },
            $addToSet: {
              subTaskId: getSiteAssessmentRes?._id,
            },
          },
          { upsert: true }
        );
        await CreateActivity(userEmail!, getUser?.firstName!, {
          messageType: "opportunity",
          operation: "update",
          productId: product_id,
          customMessage: `Site assessment adjustments completed successfully`,
        });
      }
    }
    return {
      success: true,
      message: "Roof and EPC details added successfully",
    };
  } catch (error) {
    console.error("Error adding roof and EPC details:", error);
    return { success: false, message: "Failed to add roof and EPC details" };
  }
}

export async function getFinancialsData(product_Id: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({ email: userEmail });

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    // Update mentor in the Product document
    const opportunity = await Opportunity.findOne({
      projectId: product_Id,
    }).select("quickQuoteGenerated");
    const cleanedProduct = JSON.parse(JSON.stringify(opportunity));

    return {
      success: true,
      data: cleanedProduct,
      message: "Preliminary Design Task updated successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function storageEvEMSCheck(product_Id: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    const [storageMatch, evChargersMatch, emsMatch] = await Promise.all([
      Detail.findOne({
        productID: isProduct._id,
        "productDetails.storage": true,
      }),
      Detail.findOne({
        productID: isProduct._id,
        "productDetails.evChargers": true,
      }),
      Detail.findOne({
        productID: isProduct._id,
        "productDetails.energyManagementSystem": true,
      }),
    ]);
    return {
      success: true,
      data: {
        isStorage: !!storageMatch,
        isEvChargers: !!evChargersMatch,
        isEMS: !!emsMatch,
      },
      message: "Product detail types retrieved successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function epcCandidatesCheck(product_Id: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    const matchedEpc = await User.find({
      userType: "epc",
      installTypes: "solar",
    }).select("companyName");
    const matchedRoof = await User.find({
      userType: "epc",
      installTypes: "roof",
    }).select("companyName");

    const matchedEpcData = JSON.parse(JSON.stringify(matchedEpc));
    const matchedRoofData = JSON.parse(JSON.stringify(matchedRoof));

    return {
      success: true,
      data: {
        solar: matchedEpcData,
        roof: matchedRoofData,
      },
      message: "Product detail types retrieved successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
