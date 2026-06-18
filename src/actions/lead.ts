"use server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/model/product/product";
import { SubTask } from "@/model/subtasks";
import Lead from "@/model/task/lead";
import User from "@/model/user";
import { auth, currentUser } from "@clerk/nextjs/server";
import { CreateActivity } from "./activity";
import Detail from "@/model/details";


export async function getScoutList() {
  try {
    await connectDB();
    const loginUser = await currentUser();

    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const scoutList = await User.find({ userType: "scout" }).select("firstName lastName email -_id");

    return JSON.parse(JSON.stringify(scoutList));
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }

}
export async function updateLeadMentor(
  product_Id: string,
  mentor: { id: string; name: string }
) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({ email: userEmail });

    // const user = await currentUser();
    // const userEmail = user?.emailAddresses[0]?.emailAddress;
    // console.log("User Email:", userEmail);

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    // Update mentor in the Product document
    await Lead.create({
      projectId: product_Id,
      mentor: {
        type: "mentor",
        mentorId: mentor.id,
        mentorName: mentor.name,
        dateSelected: new Date(),
        completed: true,
      },
      createdBy: user?._id,
    });

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "lead",
      operation: "create",
      productId: product_Id,
      customMessage: `Mentor updated successfully`,
    });

    return { success: true, message: "Mentor updated successfully" };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function reviewQualification(
  product_Id: string,
  reviews: boolean,
  additionalInfo?: string
) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;

    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    if (!reviews) {
      const getLeadResponse = await Lead.findOneAndUpdate(
        {
          projectId: product_Id,
        },
        {
          $set: {
            status: "completed",
            surgeReview: {
              reviewQualification: reviews,
              completed: true,
              reviewDate: new Date(),
            },
            completedDate: new Date(),
          },
        },
        { upsert: true }
      );

      const getSubTask = await SubTask.findOne({
        subTaskId: "opportunity",
      });

      await Product.findOneAndUpdate(
        {
          productID: product_Id,
        },
        {
          $set: {
            statusData: {
              statusType: getSubTask?.subTaskId,
              statusId: getSubTask?._id,
            },
          },
          $addToSet: {
            subTaskId: getLeadResponse?._id,
          },
        },
        { upsert: true, new: true }
      );

      await CreateActivity(userEmail!, loginUser?.firstName!, {
        messageType: "lead",
        operation: "update",
        productId: product_Id,
        customMessage: `Lead completed successfully`,
      });

      return { success: true, message: "Lead completed successfully" };
    } else {
      await Lead.findOneAndUpdate(
        {
          projectId: product_Id,
        },
        {
          $set: {
            surgeReview: {
              reviewQualification: reviews,
              additionalInfo: additionalInfo,
              completed: false,
            },
          },
        },
        { upsert: true }
      );
      // Add email sending with console logs
      try {
        console.log(
          "[Surge Review] Attempting to send additional info request email..."
        );
        // Fetch details for email
        const details = await Detail.findOne({ productID: product_Id });
        const sellerName = details?.contactDetails?.contact?.name || "Seller";
        const sellerEmail =
          details?.contactDetails?.contact?.contactEmail || userEmail;
        const projectName = details?.contactDetails?.companyName || "Project";
        const EmailService = await import("@/services/email.service").then(
          (m) => m.EmailService
        );
        await EmailService.sendAdditionalInfoRequest({
          sellerEmail,
          sellerName,
          projectName,
          additionalInfo: additionalInfo || "",
          projectId: product_Id,
        });
        await CreateActivity(userEmail!, loginUser?.firstName!, {
          messageType: "email-service",
          operation: "send",
          productId: product_Id,
          customMessage: `Additional info request email sent successfully`,
        });
        console.log(
          "[Surge Review] Additional info request email sent successfully."
        );
      } catch (err) {
        console.error(
          "[Surge Review] Failed to send additional info request email:",
          err
        );
      }
      return { success: true, message: "Review completed successfully" };
    }
    // Update mentor in the Product document
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function submitAdditionalInfo(
  product_Id: string,
  additionalInfo: boolean
) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    // Update mentor in the Product document
    await Lead.updateOne(
      {
        projectId: product_Id,
      },
      {
        $set: {
          additionalInfo,
          additionalInfoDate: new Date(),
        },
      },
      { upsert: true }
    );
    await CreateActivity(userEmail!, loginUser?.firstName!, {
      messageType: "lead",
      operation: "update",
      productId: product_Id,
      customMessage: `Additional updated successfully`,
    });
    return { success: true, message: "Additional updated successfully" };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function requestProposal(product_Id: string, request: boolean) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    const userEmail = loginUser?.emailAddresses[0]?.emailAddress;
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }
    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return { success: false, message: "User not found" };
    }
    // Check if product exists in the Products collection
    const isProduct = await Product.findOne({ productID: product_Id });
    console.log(request);

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    // Check if email already sent
    const existingLead = await Lead.findOne({ projectId: product_Id });
    if (existingLead?.requestProposalEmailSent) {
      return { success: true, message: "Proposal request email already sent" };
    }

    const getLeadResponse = await Lead.findOneAndUpdate(
      {
        projectId: product_Id,
      },
      {
        $set: {
          status: "completed",
          requestProposal: {
            completed: request,
            completedDate: new Date(),
          },
          requestProposalEmailSent: true,
        },
      },
      { upsert: true }
    );
    const getSubTask = await SubTask.findOne({
      subTaskId: "opportunity",
    });

    await Product.findOneAndUpdate(
      {
        productID: product_Id,
      },
      {
        $set: {
          statusData: {
            statusType: getSubTask?.subTaskId,
            statusId: getSubTask?._id,
          },
        },
        $addToSet: {
          subTaskId: getLeadResponse?._id,
        },
      },
      { upsert: true }
    );

    // Send proposal request email to team and mentor
    try {
      console.log(
        "[Request Proposal] Attempting to send new proposal request email..."
      );
      const details = await import("@/model/details").then((m) =>
        m.default.findOne({ productID: product_Id })
      );
      const projectName = details?.contactDetails?.companyName || "Project";
      const sellerName =
        details?.contactDetails?.contact?.name ||
        user.firstName + " " + user.lastName;
      const mentor = getLeadResponse?.mentor;
      const mentorEmail = mentor?.mentorId;
      const mentorName = mentor?.mentorName || "Mentor";
      const EmailService = await import("@/services/email.service").then(
        (m) => m.EmailService
      );
      // Send to team
      await EmailService.sendNewProposalRequest({
        teamEmail: "projects@usesurge.com",
        sellerName,
        projectName,
        projectId: product_Id,
      });
      // Send to mentor if exists
      if (mentorEmail) {
        await EmailService.sendNewProposalRequest({
          teamEmail: mentorEmail,
          sellerName,
          projectName,
          projectId: product_Id,
        });
        await CreateActivity(userEmail!, loginUser?.firstName!, {
          messageType: "email-service",
          operation: "send",
          productId: product_Id,
          customMessage: `New proposal request email sent to team and mentor`,
        });
      }
      console.log(
        "[Request Proposal] New proposal request email sent to team and mentor."
      );
    } catch (err) {
      console.error(
        "[Request Proposal] Failed to send new proposal request email:",
        err
      );
    }

    return { success: true, message: "Lead completed successfully" };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

export async function getMentor(product_Id: string) {
  try {
    await connectDB();
    const loginUser = await currentUser();
    if (!loginUser) {
      return { success: false, message: "User not found" };
    }

    const [isProduct, mentors] = await Promise.all([
      Product.exists({ productID: product_Id }),
      User.find({ userType: "mentor" })
        .select("email firstName lastName")
        .sort({ firstName: 1 })
        .lean(),
    ]);

    if (!isProduct) {
      return { success: false, message: "Product not found" };
    }

    return {
      success: true,
      data: mentors,
      message: "Mentor get successfully",
    };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}
