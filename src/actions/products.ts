"use server";

import {
  IContactDetails,
  IOrganizationDetails,
  IProjectDetails,
} from "@/hooks/usePipelineStepsStore";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/model/product/product";
import { auth, currentUser } from "@clerk/nextjs/server";
import Detail from "../model/details";
import { SubTask } from "@/model/subtasks";
import Status from "@/model/status-model";
import Photo from "@/model/photos";
import DocumentModel from "@/model/documents";
import User from "@/model/user";
import mongoose from "mongoose";
import Lead from "@/model/task/lead";
import Opportunity from "@/model/task/oppurtunity";
import Notes from "@/model/notes";
import { cleanMongoDoc } from "@/utils/clean-mongoDoc";
import QuickQuoted from "@/model/task/quick-quoated";
import FinalProposal from "@/model/task/final-proposal";
import SiteAssessment from "@/model/task/site-assestment";
import FinalContract from "@/model/task/final-contract";
import EngineeringPermitting from "@/model/task/engineering-permitting";
import PTO from "@/model/task/pto";
import Installation from "@/model/task/installation";
import AllocatingPartners from "@/model/task/allocating-partner";
import { EmailService } from "@/services/email.service";
import { IEngineeringPermitting } from "@/model/task/engineering-permitting";
import { IInstallation } from "@/model/task/installation";
import { CreateActivity } from "./activity";
// import { IFinalProposal } from '@/types/final-proposal-types';
// import { IInstallation } from '@/types/installation-types';

// async function generateUniqueNumericProductId(): Promise<string> {
//   // Find all products and get the highest numeric productID
//   const allProducts = await Product.find({}).select("productID").lean();

//   let maxId = 10000; // Start from 10000, so first project will be 10001

//   for (const product of allProducts) {
//     const productId = product.productID;
//     // Check if productID is numeric (only digits)
//     if (productId && /^\d+$/.test(productId)) {
//       const numericId = parseInt(productId, 10);
//       if (!isNaN(numericId) && numericId > maxId) {
//         maxId = numericId;
//       }
//     }
//   }

//   // Increment and return as string
//   const newId = (maxId + 1).toString();
//   return newId;
// }

export async function createProductAction() {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "Unauthorized" };
    }
    const user = await currentUser();

    const userEmail = user?.emailAddresses[0]?.emailAddress;
    const isUser = await User.findOne({ email: userEmail });

    const productID = Math.floor(100000 + Math.random() * 900000).toString();

    const newProduct = await Product.create({
      statusData: {
        statusType: "draft",
        statusId: "67b4c5251314f17dbac57f05",
      },
      isFormCompleted: false,
      userEmail,
      productID,
      userId: isUser?._id,
    });

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "project",
      operation: "create",
      productId: productID,
      customMessage: `Project created successfully`,
    });

    return {
      success: true,
      message: "Product created successfully",
      product: JSON.parse(JSON.stringify(newProduct)),
    };
  } catch (error: any) {
    console.error("Error creating product:", error);
    return {
      success: false,
      message: "Failed to create product",
      error: error.message,
    };
  }
}

export async function addNewProductsPipelineStepsData(
  product_Id: string,
  detailsName: "contactDetails" | "organizationDetails" | "productDetails",
  details: IContactDetails | IOrganizationDetails | IProjectDetails
) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }
    console.log("product_Id", product_Id);

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    // console.log("User Email:", userEmail);

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    // Check if there is already a details entry for this productID
    const existingDetails = await Detail.findOne({ productID: product_Id });

    const updateFields: any = {};
    let updateDetailsName = "";
    if (detailsName === "contactDetails") {
      updateFields.contactDetails = details;
      updateDetailsName = "Contact Details";
    } else if (detailsName === "organizationDetails") {
      updateFields.organizationDetails = details;
      updateDetailsName = "Organization Details";
    } else if (detailsName === "productDetails") {
      updateDetailsName = "Product Details";
      updateFields.productDetails = details;
    }
    console.log('"updateFields"', updateFields);
    console.log('"existingDetails"', existingDetails);

    if (existingDetails) {
      // Update only the specified detail
      await Detail.findOneAndUpdate(
        { productID: product_Id },
        { $set: updateFields },
        { new: true, upsert: true }
      );

      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "detail",
        operation: "update",
        productId: product_Id,
        customMessage: `${updateDetailsName} updated successfully`,
      });

      return {
        success: true,
        message: `${updateDetailsName} updated successfully`,
      };
    } else {
      const newDetails = await Detail.create({
        productID: product_Id,
        ...updateFields,
      });

      console.log("newDetails", newDetails);

      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "detail",
        operation: "create",
        productId: product_Id,
        customMessage: `${updateDetailsName} added successfully`,
      });

      if (newDetails) {
        await Product.findOneAndUpdate(
          { productID: product_Id },
          { $set: { detailId: newDetails._id } },
          { new: true }
        );

        return {
          success: true,
          message: `${updateDetailsName} added successfully`,
        };
      } else {
        return {
          success: false,
          message: `${updateDetailsName} creation failed`,
        };
      }
    }
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function checkPipelineFormComplete(productId: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }

    // const user = await currentUser();
    // const userEmail = user?.emailAddresses[0]?.emailAddress;
    // console.log("User Email:", userEmail);

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({
      productID: productId,
      isFormCompleted: true,
    });

    if (!isProduct) {
      return { success: false, message: "isFormCompleted is false" };
    }
    return { success: true, message: "isFormCompleted is true" };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to check form" };
  }
}
export async function getSepecificPipleinFormData(productId: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }
    console.log("producid", productId);

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    console.log("User Email:", userEmail);

    // Admins can access any product; others only their own
    const dbUser = await User.findOne({ email: userEmail });
    const dbRole =
      typeof dbUser?.userType === "string"
        ? dbUser.userType.toLowerCase()
        : undefined;
    const clerkRole =
      typeof (user as any)?.publicMetadata?.role === "string"
        ? ((user as any).publicMetadata.role as string).toLowerCase()
        : undefined;
    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isAdminEmail = userEmail
      ? adminEmails.includes(userEmail.toLowerCase())
      : false;
    const isAdmin = dbRole === "admin" || clerkRole === "admin" || isAdminEmail;

    const finder = isAdmin
      ? { productID: productId }
      : { productID: productId, userEmail };

    console.log(
      "[getSepecificPipleinFormData] userEmail:",
      userEmail,
      "role:",
      dbRole || clerkRole,
      "isAdmin:",
      isAdmin,
      "finder:",
      JSON.stringify(finder)
    );
    const getProduct = await Product.findOne(finder).populate({
      path: "detailId",
      model: Detail,
    });
    // console.log("isProductId", getProduct);
    const cleanedProduct = JSON.parse(JSON.stringify(getProduct));
    if (!getProduct) {
      return {
        success: false,
        message: "not getting pipelineFormData",
      };
    }
    return {
      success: true,
      data: cleanedProduct,
      message: "get pipelineFormData successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}

export async function getDataWithDetails(productId: string) {
  try {
    await connectDB();
    // const { userId } = await auth();

    // if (!userId) {
    //   return { success: false, message: "User not found" };
    // }
    console.log("productId", productId);
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    // Determine admin to optionally skip userEmail filter
    const dbUser = await User.findOne({ email: userEmail });
    const dbRole =
      typeof dbUser?.userType === "string"
        ? dbUser.userType.toLowerCase()
        : undefined;
    const clerkRole =
      typeof (user as any)?.publicMetadata?.role === "string"
        ? ((user as any).publicMetadata.role as string).toLowerCase()
        : undefined;
    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isAdminEmail = userEmail
      ? adminEmails.includes(userEmail.toLowerCase())
      : false;
    const isAdmin = dbRole === "admin" || clerkRole === "admin" || isAdminEmail;

    // const getProduct = await Product.findOne({
    //   productID: productId,
    // });
    // console.log("getProduct", getProduct);

    const finder = isAdmin
      ? { productID: productId }
      : { productID: productId, userEmail };
    console.log(
      "[getDataWithDetails] userEmail:",
      userEmail,
      "role:",
      dbRole || clerkRole,
      "isAdmin:",
      isAdmin,
      "finder:",
      JSON.stringify(finder)
    );

    const getProduct = await Product.findOne(finder)
      .populate({ path: "detailId", model: Detail })
      .populate({
        path: "photoId",
        model: Photo,
        select: "-_id photos productID",
      })
      .populate({
        path: "userId",
        model: User,
        select: "-_id email phone userType photos firstName",
      });

    const getSystemSize = await Opportunity.findOne({
      projectId: productId,
    }).select(
      "quickQuoteGenerated.systemSize quickQuoteGenerated.grossSystemCost quickQuoteGenerated.netSystemCost quickQuoteGenerated.pricePerWatt quickQuoteGenerated.surgeMarkup quickQuoteGenerated.incentiveAmount quickQuoteGenerated.commissionSplit quickQuoteGenerated.depositAmount quickQuoteGenerated.sponsorPayout quickQuoteGenerated.sellerCommission quickQuoteGenerated.mentorCommission"
    );

    const getEpcTeamMember = await AllocatingPartners.findOne({
      projectId: productId,
    }).select("buildPartnerSelected.solarBuildPartner");

    console.log(
      "🔍 [getDataWithDetails] Searching for notes with projectId:",
      productId
    );

    // Test direct database query
    const mongoose = require("mongoose");
    const db = mongoose.connection.db;
    const notesCollection = db.collection("notes");
    const directQuery = await notesCollection.findOne({ projectId: productId });
    console.log("🔍 [getDataWithDetails] Direct DB query result:", directQuery);

    const getNotes = await Notes.findOne({
      projectId: productId,
    });

    console.log("🔍 [getDataWithDetails] Raw notes from DB:", getNotes);
    console.log("🔍 [getDataWithDetails] Notes collection exists:", !!Notes);
    console.log("🔍 [getDataWithDetails] Notes model name:", Notes.modelName);

    const cleanedProduct = JSON.parse(JSON.stringify(getProduct));
    const cleanedSystemSize = JSON.parse(JSON.stringify(getSystemSize));
    const cleanedEpcTeamMember = JSON.parse(JSON.stringify(getEpcTeamMember));
    const cleanedNotes = JSON.parse(JSON.stringify(getNotes));

    console.log("🔍 [getDataWithDetails] Cleaned notes:", cleanedNotes);

    console.log(
      "🔍 Raw project details from DB:",
      getProduct?.detailId?.productDetails
    );
    console.log(
      "🔍 Cleaned project details:",
      cleanedProduct?.detailId?.productDetails
    );

    const cleanedData = {
      ...cleanedProduct,
      systemSize: cleanedSystemSize?.quickQuoteGenerated?.systemSize,
      grossSystemCost: cleanedSystemSize?.quickQuoteGenerated?.grossSystemCost,
      netSystemCost: cleanedSystemSize?.quickQuoteGenerated?.netSystemCost,
      epcTeamMember:
        cleanedEpcTeamMember?.buildPartnerSelected?.solarBuildPartner,
      opportunityData: cleanedSystemSize?.quickQuoteGenerated,
      notesData: cleanedNotes,
    };

    if (!getProduct) {
      return {
        success: false,
        message: "can not get data with details",
      };
    }

    return {
      success: true,
      data: cleanedData,
      message: "get data with details successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}

export async function getPhotosData(productId: string) {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }
    // console.log("producid", productId);

    // const user = await currentUser();
    // console.log("User Email:", userEmail);

    // Check if product exists in the Products collection
    // const isProduct = true;
    const getProductPhoto = await Photo.findOne({
      productID: productId,
    });

    if (!getProductPhoto) {
      return {
        success: false,
        message: "can not get data with photos",
      };
    }
    const cleanedProduct = JSON.parse(JSON.stringify(getProductPhoto));

    return {
      success: true,
      data: cleanedProduct,
      message: "get data with photos successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}
export async function getDocuments(productId: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }

    const getProductDocuments = await DocumentModel.findOne({
      productID: productId,
    });

    const getProposalFromOppurtunity = await Opportunity.findOne({
      projectId: productId,
    }).select("quickQuoteGenerated.proposalData");

    const getPermitPackage = await EngineeringPermitting.findOne({
      projectId: productId,
    }).select("permitPackages.permitPackages");

    if (!getProductDocuments) {
      return {
        success: false,
        message: "can not get data with docuemnts",
      };
    }
    const cleanedProduct = JSON.parse(JSON.stringify(getProductDocuments));
    const cleanedProposal = JSON.parse(
      JSON.stringify(getProposalFromOppurtunity)
    );
    const cleanedPermitPackage = JSON.parse(JSON.stringify(getPermitPackage));

    return {
      success: true,
      data: {
        cleanedProduct,
        cleanedProposal,
        cleanedPermitPackage,
      },
      message: "get data with Documents successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}

export async function getSubtaskData(productId: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }

    const findSubtaskData = await SubTask.findOne({
      productID: productId,
    });

    // console.log("isProductId", getProduct);

    if (!findSubtaskData) {
      return { success: false, message: "subTasksData Failed" };
    }
    const cleanedProduct = JSON.parse(JSON.stringify(findSubtaskData));

    return {
      success: true,
      data: cleanedProduct,
      message: "get subTasksdata successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}
export async function updateSubtask(
  productId: string,
  currentData: any,
  nextCardData: any
) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;
    console.log("User Email:", userEmail);

    // Check if product exists in the Products collection
    const isUser = await User.findOne({ email: userEmail });

    const findSubtaskData = await SubTask.findOne({
      subTaskId: currentData?.subTaskId,
    });

    if (!findSubtaskData) {
      return { success: false, message: "failded to update SubTasksData" };
    }
    // console.log(findSubtaskData);

    // console.log("isProductId", getProduct);
    const getStatus = await Status.findOne({
      statusId: nextCardData?.subTaskId,
    });
    console.log(findSubtaskData?._id, isUser?._id);

    await Product.findOneAndUpdate(
      {
        productID: productId,
      },
      {
        $addToSet: {
          subTaskId: {
            id: new mongoose.Types.ObjectId(findSubtaskData?._id),
            userId: new mongoose.Types.ObjectId(isUser?._id),
          },
        }, // Add new ID without duplicates
        $set: {
          statusData: {
            statusType: getStatus?.statusId,
            statusId: getStatus?._id,
          },
        },
      },
      { new: true, upsert: true }
    );
    // await Product.fin

    return {
      success: true,
      message: "update data with subtaske successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}

export async function getAllSubtask(id: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }

    const findSubtaskData = await SubTask.find();

    if (!findSubtaskData) {
      return { success: false, message: "failded to update SubTasksData" };
    }
    const product = await Product.findOne({
      productID: id,
    });
    console.log("product", product);

    const productSubTaskIds = product?.subTaskId?.map(
      (subTask: { id: { toString: () => any } }) => subTask.id.toString() // Extract the `id`, not the full object
    );

    console.log("productSubTaskIds", productSubTaskIds);

    const updatedSubtasks = findSubtaskData.map((subtask) => ({
      ...subtask.toObject(),
      isComplete: productSubTaskIds.includes(subtask._id.toString()),
    }));

    const cleanedProduct = JSON.parse(JSON.stringify(updatedSubtasks));

    return {
      success: true,
      data: cleanedProduct,
      message: "update data with subtask successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}
export async function getAllTask(id: string) {
  try {
    await connectDB();
    // const { userId } = await auth();

    // if (!userId) {
    //   return { success: false, message: "User not found" };
    // }

    let user;
    try {
      user = await currentUser();
    } catch (error: any) {
      // Handle Clerk API errors gracefully
      console.error("Error checking form: ClerkAPIResponseError:", error);
      // Return error response instead of throwing
      return {
        success: false,
        message: "Authentication error. Please try again.",
        data: null,
      };
    }

    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    const findSubtaskData = await SubTask.find().lean();

    if (!findSubtaskData || findSubtaskData.length === 0) {
      return { success: false, message: "No SubTasks found" };
    }

    const [
      findLead,
      findOpportunity,
      findQuickQuoted,
      findFinalProposal,
      allocatedPartners,
      findSiteAssessment,
      findFinalContract,
      engAndPermitting,
      installation,
      pto,
    ] = await Promise.all([
      Lead.findOne({ projectId: id }).lean(),
      Opportunity.findOne({ projectId: id }).lean(),
      QuickQuoted.findOne({ projectId: id }).lean(),
      FinalProposal.findOne({ projectId: id }).lean(),
      AllocatingPartners.findOne({ projectId: id }).lean(),
      SiteAssessment.findOne({ projectId: id }).lean(),
      FinalContract.findOne({ projectId: id }).lean(),
      EngineeringPermitting.findOne({
        projectId: id,
      }).lean() as unknown as IEngineeringPermitting | null,
      Installation.findOne({
        projectId: id,
      }).lean() as unknown as IInstallation | null,
      PTO.findOne({ projectId: id }).lean(),
    ]);

    // Check if Step 26 (Deposit Paid) is complete and Step 27 (Equipment Ordered) is not yet ordered.
    // Check for existence of findFinalProposal and installation documents before accessing properties
    if (engAndPermitting?.isFiftyPerPaid && !installation?.equipmentOrdered) {
      try {
        // Fetch project details for email
        const projectDetails = await Detail.findOne({ productID: id });
        const projectName =
          projectDetails?.contactDetails?.companyName ||
          projectDetails?.name ||
          "Project";
        const projectCity =
          projectDetails?.contactDetails?.contact?.address?.city || "N/A";
        const projectState =
          projectDetails?.contactDetails?.contact?.address?.state || "N/A";
        const projectAddress =
          projectDetails?.contactDetails?.contact?.address?.street || "N/A";

        console.log(
          `[getAllTask] Triggering \'Equipment Ordered\' email for projectId: ${id}`
        );

        // Send 'Equipment Ordered' email
        await EmailService.sendEquipmentOrdered({
          teamEmail: "projects@usesurge.com",
          projectName,
          projectCity,
          projectState,
          projectAddress,
          projectId: id,
        });
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "email-service",
          operation: "send",
          productId: id,
          customMessage: `Equipment ordered email sent to team for ${id}`,
        });
        console.log(
          `[getAllTask] \'Equipment Ordered\' email sent for projectId: ${id}`
        );

        // Mark equipmentOrdered as true in the Installation document
        await Installation.findOneAndUpdate(
          { projectId: id },
          { $set: { equipmentOrdered: true } },
          { upsert: true, new: true }
        );
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "installation",
          operation: "update",
          productId: id,
          customMessage: `Marked equipmentOrdered as true for ${id}`,
        });
        console.log(
          `[getAllTask] Marked equipmentOrdered as true for projectId: ${id}`
        );
      } catch (emailError) {
        console.error(
          `[getAllTask] Failed to trigger \'Equipment Ordered\' email or update status for projectId: ${id}`,
          emailError
        );
      }
    }

    const data = {
      allTask: cleanMongoDoc(findSubtaskData),
      lead: cleanMongoDoc(findLead),
      opportunity: cleanMongoDoc(findOpportunity),
      quickQuoted: cleanMongoDoc(findQuickQuoted),
      finalProposal: cleanMongoDoc(findFinalProposal),
      allocatingPartners: cleanMongoDoc(allocatedPartners),
      siteAssessment: cleanMongoDoc(findSiteAssessment),
      finalContract: cleanMongoDoc(findFinalContract),
      EngineeringPermitting: cleanMongoDoc(engAndPermitting),
      installation: cleanMongoDoc(installation),
      pto: cleanMongoDoc(pto),
    };
    // console.log("all subtask data with id", id, data);

    return {
      success: true,
      data,
      message: "Fetched tasks successfully",
    };
  } catch (error) {
    console.error("Error checking form:", error);
    return { success: false, message: "Failed to get form data" };
  }
}

export async function updatePipelineDetails(
  productId: string,
  detailsData: any
) {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    const findDetails = await Detail.findOneAndUpdate(
      { productID: productId },
      { $set: detailsData },
      { new: true, upsert: true }
    );

    if (!findDetails) {
      return { success: false, message: "failded to update DetailsData" };
    }

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "detail",
      operation: "update",
      productId: productId,
      detailId: findDetails._id,
    });
    return {
      success: true,
      message: "update Details Data successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}

export async function getPipelineData() {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }

    const allStatus = await Status.find();

    const cleanedProduct = JSON.parse(JSON.stringify(allStatus));

    return {
      success: true,
      data: cleanedProduct,
      message: "update data with statusModel successfully",
    };
  } catch (error) {
    console.error("Error checking form :", error);
    return { success: false, message: "Failed to get form data" };
  }
}
// export async function addStatus() {
//   try {
//     await connectDB();
//     const { userId } = await auth();
//     console.log(userId);

//     if (!userId) {
//       return { success: false, message: "User not found" };
//     }
//     const filtersName = [
//       { statusName: "Draft", statusId: "draft" },
//       { statusName: "Lead", statusId: "lead" },
//       { statusName: "Opportunity", statusId: "opportunity" },
//       { statusName: "Quick Quoted", statusId: "quick-quoted" },
//       { statusName: "Final Proposal", statusId: "final-proposal" },
//       { statusName: "Allocating Partners", statusId: "allocating-partners" },
//       { statusName: "Site Assessment", statusId: "site-assessment" },
//       { statusName: "Final Contract", statusId: "final-contract" },
//       {
//         statusName: "Engineering + Permitting",
//         statusId: "engineering-permitting",
//       },
//       { statusName: "Installation", statusId: "installation" },
//       { statusName: "PTO", statusId: "pto" },
//     ];

//     for (const filtersc of filtersName) {
//       await Status.create({
//         statusName: filtersc.statusName,
//         statusId: filtersc.statusId,
//       });
//     }

//     return {
//       success: true,
//       message: "add data with statusModel successfully",
//     };
//   } catch (error) {
//     console.error("Error checking form :", error);
//     return { success: false, message: "Failed to get form data" };
//   }
// }
