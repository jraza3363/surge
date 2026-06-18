"use server";
import { connectDB } from "@/lib/mongodb";
import Detail from "@/model/details";
import { Product } from "@/model/product/product";
import { SubTask } from "@/model/subtasks";
import AllocatingPartners from "@/model/task/allocating-partner";
import User from "@/model/user";
import { currentUser } from "@clerk/nextjs/server";
import { CreateActivity } from "./activity";
import Lead from "@/model/task/lead";

export async function buildPartnerSelected(
  projectId: string,
  selectedData: { epcCandidateValue?: string[] }
) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({
      email: loginUser.emailAddresses[0]?.emailAddress!,
    });

    if (!user) {
      return { success: false, message: "User not found" };
    }

    console.log("projectId", projectId);
    console.log("selectedData", selectedData);

    await AllocatingPartners.create({
      projectId,
      buildPartnerSelected: {
        solarBuildPartner: selectedData.epcCandidateValue || "",
        roofBuildPartner: [], // Empty array since roofing is removed
        completed: true,
      },
      createdBy: user!._id,
    });
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "allocating-partner",
      operation: "update",
      productId: projectId,
      customMessage: `Build partner selected successfully`,
    });

    // Fetch project, mentor, and EPC info
    const projectDetails = await Detail.findOne({ productID: projectId });
    // Fetch mentor info from Lead
    const lead = await Lead.findOne({ projectId });
    let mentorEmail = "";
    let mentorName = "";
    if (lead?.mentor) {
      if (lead.mentor.mentorId && lead.mentor.mentorId.includes("@")) {
        mentorEmail = lead.mentor.mentorId;
        mentorName = lead.mentor.mentorName;
      } else if (lead.mentor.mentorId) {
        const mentorUser = await User.findById(lead.mentor.mentorId);
        mentorEmail = mentorUser?.email || "";
        mentorName = mentorUser
          ? `${mentorUser.firstName} ${mentorUser.lastName}`
          : "";
      }
    }
    const epcCompanies = [
      ...(selectedData.epcCandidateValue || []),
    ];
    for (const companyName of epcCompanies) {
      const epcUser = await User.findOne({ companyName });
      if (!epcUser) continue;
      // Prepare DocuSeal recipients array
      const recipients = [
        {
          role: "Ali - Surge CEO",
          email: "ali@usesurge.com",
          complete: true,
          fields: [
            {
              name: "Effective Date",
              default_value: new Date().toISOString().split("T")[0],
              readonly: true,
            },
            {
              name: "Project Address",
              default_value: projectDetails?.organizationDetails?.address || "",
              readonly: true,
            },
            {
              name: "Client Name",
              default_value: projectDetails?.contactDetails?.companyName || "",
              readonly: true,
            },
            {
              name: "Contract Price",
              default_value: "$185,000",
              readonly: true,
            },
            { name: "Ali - Name", default_value: "Ali Turner", readonly: true },
            {
              name: "Ali - Title",
              default_value: "Owner & CEO",
              readonly: true,
            },
            {
              name: "Ali - Date Signed",
              default_value: new Date().toISOString().split("T")[0],
              readonly: true,
            },
          ],
        },
        {
          role: "Surge Master Strategist",
          email: mentorEmail,
          fields: [
            { name: "MS Full Name", default_value: mentorName, readonly: true },
            {
              name: "MS Title",
              default_value: "Master Strategist",
              readonly: true,
            },
          ],
        },
        {
          role: "Partner Representative",
          email: epcUser.email,
          fields: [
            {
              name: "Partner Company Name",
              default_value: epcUser.companyName,
              readonly: true,
            },
          ],
        },
      ];
      // Send DocuSeal contract
      const docuseal = require("@docuseal/api");
      docuseal.configure({
        key: process.env.DOCUSEAL_API_KEY,
        url: "https://api.docuseal.com",
      });
      const docusealSubmission = await docuseal.createSubmission({
        template_id: 823572,
        send_email: true,
        order: "preserved",
        submitters: recipients,
      });
      await CreateActivity(userEmail!, user?.firstName!, {
        messageType: "allocating-partner",
        operation: "create",
        productId: projectId,
        customMessage: `DocuSeal Service Contract sent successfully`,
      });

      console.log(
        "[DocuSeal Service Contract] Sent to:",
        recipients.map((r) => r.email)
      );
      console.log(
        "[DocuSeal Service Contract] API response:",
        docusealSubmission
      );
    }

    return {
      success: true,
      message: "Build partner selected successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function financingAllocated(
  projectId: string,
  selectedData: { financingType?: string; financePartner?: string }
) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({
      email: loginUser.emailAddresses[0]?.emailAddress!,
    });

    if (!user) {
      return { success: false, message: "User not found" };
    }

    console.log("projectId", projectId);
    const getAllocatingPartnerRes = await AllocatingPartners.findOneAndUpdate(
      { projectId },
      {
        $set: {
          financingAllocated: {
            financingType: selectedData.financingType,
            financePartner: selectedData.financePartner,
            completed: true,
          },
          completedDate: new Date(),
          status: "completed",
        },
      },
      { upsert: true, new: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "allocating-partner",
      productId: projectId,
      operation: "update",
      customMessage: `Financing allocated successfully`,
    });
    const getSubTask = await SubTask.findOne({
      subTaskId: "site-assessment",
    });

    await Product.findOneAndUpdate(
      {
        productID: projectId,
      },
      {
        $set: {
          statusData: {
            statusType: getSubTask?.subTaskId,
            statusId: getSubTask?._id,
          },
        },
        $addToSet: {
          subTaskId: getAllocatingPartnerRes?._id,
        },
      },
      { upsert: true, new: true }
    );
    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "project",
      productId: projectId,
      operation: "update",
      customMessage: `Status updated & allocating-partner ID added`,
    });
    return {
      success: true,
      message: "Financing allocated successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function getSollarRoofBuildPartner(product_Id: string) {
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

    const checkReRoof = await Detail.findOne({
      productID: product_Id,
      "productDetails.reRoof": true,
    });

    console.log(checkReRoof);

    let matchedRoof: any;

    if (checkReRoof) {
      matchedRoof = await User.find({
        userType: "epc",
        installTypes: "roof",
      }).select("companyName");
    }

    const matchedEpcData = JSON.parse(JSON.stringify(matchedEpc));
    const matchedRoofData = matchedRoof
      ? JSON.parse(JSON.stringify(matchedRoof))
      : [];

    return {
      success: true,
      data: {
        solar: matchedEpcData,
        roof: matchedRoofData,
      },
      message: "Build partner Solar and Roof retrieved successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
export async function getAllBuildPartner(product_Id: string) {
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

    const matchedData = await User.find({
      userType: "epc",
      installTypes: { $in: ["solar", "roof"] }, // ✅ key change here
    }).select("companyName");

    const cleanedData = JSON.parse(JSON.stringify(matchedData));

    return {
      success: true,
      data: cleanedData,
      message: "Build partner Solar and Roof retrieved successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
