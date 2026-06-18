"use server";

import { connectDB } from "@/lib/mongodb";
import { auth, currentUser } from "@clerk/nextjs/server";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import DocumentModel from "@/model/documents";
import Photo from "@/model/photos";
import { Product } from "@/model/product/product";
import { SubTask } from "@/model/subtasks";
import Status from "@/model/status-model";
import { CreateActivity } from "./activity";

const mimeTypeMap: Record<string, string> = {
  "application/pdf": "application/pdf",
  "application/msword": "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "application/docx",
  "application/vnd.ms-excel": "application/excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
    "application/sheet",
  "application/vnd.ms-powerpoint": "application/ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "application/pptx",
  "text/plain": "text/plain",
  "application/rtf": "application/rtf",
  "application/vnd.oasis.opendocument.text": "application/odt",
  "text/csv": "text/csv",
  "application/csv": "text/csv",

  // Images
  "image/jpeg": "image/jpeg",
  "image/png": "image/png",
  "image/gif": "image/gif",
  "image/svg+xml": "image/svg+xml",
};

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

export async function uploadDocumentsPhotos(
  uploadData: any[],
  product_id: string
) {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    let documentId: string | null = null;
    let photoId: string | null = null;

    for (const data of uploadData) {
      const { fileType, files } = data;
      const uploadData: {
        url?: string;
        size: number;
        type: string;
        name: string;
      }[] = [];

      for (const file of files) {
        // console.log("files", file.file);

        const fileUrl = await uploadToS3(file.file); // Upload file to S3
        const shortType = mimeTypeMap[file.file.type] || file.file.type; // fallback if not found

        uploadData.push({
          url: fileUrl,
          size: file.file.size,
          type: shortType,
          name: file.file.name,
        });
      }

      // name: "Bills.doc", size: "1.8 MB", type: "doc"
      // console.log(fileUrls);
      if (fileType === "utilityBills") {
        const getDocuemt = await DocumentModel.findOneAndUpdate(
          { productID: product_id },
          { $push: { utilityBills: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        documentId = getDocuemt?._id;

        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "document",
          operation: "create",
          productId: product_id,
          documentId: getDocuemt?._id,
          customMessage: `Documents uploaded successfully`,
        });
      } else if (fileType === "intervalData") {
        const getDocument = await DocumentModel.findOneAndUpdate(
          { productID: product_id },
          { $push: { intervalData: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        documentId = getDocument?._id;
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "document",
          operation: "create",
          productId: product_id,
          documentId: getDocument?._id,
          customMessage: `Interval data CSV uploaded successfully`,
        });
      } else if (fileType === "proposals") {
        const getDocument = await DocumentModel.findOneAndUpdate(
          { productID: product_id },
          { $push: { proposals: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        documentId = getDocument?._id as any;
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "document",
          operation: "create",
          productId: product_id,
          documentId: getDocument?._id,
          customMessage: `Proposal document(s) uploaded successfully`,
        });
      } else if (fileType === "contracts") {
        const getDocument = await DocumentModel.findOneAndUpdate(
          { productID: product_id },
          { $push: { contracts: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        documentId = getDocument?._id as any;
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "document",
          operation: "create",
          productId: product_id,
          documentId: getDocument?._id,
          customMessage: `Contract document(s) uploaded successfully`,
        });
      } else if (fileType === "financials") {
        const getDocument = await DocumentModel.findOneAndUpdate(
          { productID: product_id },
          { $push: { financials: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        documentId = getDocument?._id as any;
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "document",
          operation: "create",
          productId: product_id,
          documentId: getDocument?._id,
          customMessage: `Financial document(s) uploaded successfully`,
        });
      } else if (fileType === "siteSurvey") {
        const getDocument = await DocumentModel.findOneAndUpdate(
          { productID: product_id },
          { $push: { siteSurvey: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        documentId = getDocument?._id as any;
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "document",
          operation: "create",
          productId: product_id,
          documentId: getDocument?._id,
          customMessage: `Site survey document(s) uploaded successfully`,
        });
      } else if (fileType === "permits") {
        const getDocument = await DocumentModel.findOneAndUpdate(
          { productID: product_id },
          { $push: { permits: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        documentId = getDocument?._id as any;
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "document",
          operation: "create",
          productId: product_id,
          documentId: getDocument?._id,
          customMessage: `Permit document(s) uploaded successfully`,
        });
      } else if (fileType === "photos") {
        const getPhotos = await Photo.findOneAndUpdate(
          { productID: product_id },
          { $push: { photos: { $each: uploadData } } },
          { upsert: true, new: true }
        );
        photoId = getPhotos?._id;
        await CreateActivity(userEmail!, user?.firstName!, {
          messageType: "photo",
          operation: "create",
          productId: product_id,
          photoId: getPhotos?._id,
          customMessage: `Photos uploaded successfully`,
        });
      }
    }

    const findStatusData = await Status.findOne({
      statusId: "lead",
    });

    await Product.findOneAndUpdate(
      { productID: product_id },
      {
        $set: {
          statusData: {
            statusType: findStatusData?.statusId,
            statusId: findStatusData?._id,
          },
          isFormCompleted: true,
          ...(documentId && { documentId }),
          ...(photoId && { photoId }),
        },
      },
      { new: true, upsert: true }
    );

    return { success: true, message: `Added successfully` };
  } catch (error) {
    console.error("Error adding details:", error);
    return { success: false, message: "Failed to add details" };
  }
}

// Upload proposal files and store under DocumentModel.proposals
export async function uploadProposalDocument(
  uploadData: any[],
  product_id: string
) {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    const proposalUrls: { fileUrl: string }[] = [];

    for (const data of uploadData) {
      const { files } = data; // we ignore fileType and always save as proposals
      for (const file of files) {
        const fileUrl = await uploadToS3(file.file);
        proposalUrls.push({ fileUrl });
      }
    }

    const getDocument = await DocumentModel.findOneAndUpdate(
      { productID: product_id },
      { $push: { proposals: { $each: proposalUrls } } },
      { upsert: true, new: true }
    );

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "document",
      operation: "create",
      productId: product_id,
      documentId: getDocument?._id,
      customMessage: `Proposal document(s) uploaded successfully`,
    });

    return { success: true };
  } catch (error) {
    console.error("Error uploading proposal document:", error);
    return { success: false, message: "Failed to upload proposal document" };
  }
}

export async function uploadContractDocument(
  uploadData: any[],
  product_id: string
) {
  try {
    await connectDB();
    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    if (!userEmail) {
      return { success: false, message: "User not found" };
    }

    const contractUrls: { fileUrl: string }[] = [];

    for (const data of uploadData) {
      const { files } = data;
      for (const file of files) {
        const fileUrl = await uploadToS3(file.file); // Upload file to S3
        contractUrls.push({ fileUrl });
      }
    }

    const getDocument = await DocumentModel.findOneAndUpdate(
      { productID: product_id },
      { $push: { contracts: { $each: contractUrls } } },
      { upsert: true, new: true }
    );

    if (!getDocument) {
      return { success: false, message: "Failed to update document model" };
    }

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "document",
      operation: "create",
      productId: product_id,
      documentId: getDocument?._id,
      customMessage: `Contract document(s) uploaded successfully`,
    });

    return {
      success: true,
      message: `Contract document(s) added successfully`,
    };
  } catch (error) {
    console.error("Error uploading contract documents:", error);
    return { success: false, message: "Failed to upload contract documents" };
  }
}

export async function deleteDocumentPhoto(product_id: string, fileUrl: string) {
  try {
    await connectDB();
    const { userId } = await auth();

    if (!userId) {
      return { success: false, message: "User not found" };
    }

    const user = await currentUser();
    const userEmail = user?.emailAddresses[0]?.emailAddress;

    // Remove the file from all possible document arrays
    // Note: utilityBills and intervalData use 'url' field
    // while contracts, proposals, financials, siteSurvey, permits use 'fileUrl' field
    const updatedDoc = await DocumentModel.findOneAndUpdate(
      { productID: product_id },
      {
        $pull: {
          utilityBills: { url: fileUrl },
          intervalData: { url: fileUrl },
          contracts: { fileUrl: fileUrl },
          proposals: { fileUrl: fileUrl },
          financials: { fileUrl: fileUrl },
          siteSurvey: { fileUrl: fileUrl },
          permits: { fileUrl: fileUrl },
        },
      }, // removes only that file
      { new: true }
    );

    if (!updatedDoc) {
      return { success: false, message: "Document not found" };
    }

    await CreateActivity(userEmail!, user?.firstName!, {
      messageType: "document",
      operation: "delete",
      productId: product_id,
      documentId: updatedDoc?._id,
      customMessage: `Document deleted successfully`,
    });

    return { success: true, message: "Document deleted successfully" };
  } catch (error) {
    console.error("Error deleting document:", error);
    return { success: false, message: "Failed to delete document" };
  }
}