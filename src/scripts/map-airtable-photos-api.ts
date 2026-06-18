// @ts-nocheck

/**
 * ⚠️ THIS SCRIPT IS TEMPORARILY DISABLED FOR VERCEL DEPLOYMENT
 *
 * This is a data migration script for local use only.
 * It's commented out to prevent TypeScript build errors on Vercel.
 *
 * To use this script locally:
 * 1. Uncomment all code below
 * 2. Ensure .env.local has all required credentials
 * 3. Run: npm run map-photos-api
 */

export {}; // Make this a module to satisfy TypeScript

/*
// Script to map Airtable photos to MongoDB projects using Airtable API
//
// This script fetches data directly from Airtable API, which includes photo attachments
// that don't export properly to CSV.
//
// Prerequisites:
// 1. Airtable Personal Access Token in .env.local
// 2. AWS credentials in .env.local
// 3. MongoDB connection string in .env.local
//
// Usage:
// npm run map-photos-api

// Load environment variables from .env.local
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

import axios from "axios";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { connectDB } from "../lib/mongodb";
import Photo from "../model/photos";
import { Product } from "../model/product/product";
import Detail from "../model/details";
import fs from "fs";

// Initialize S3 Client
const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

interface AirtableAttachment {
  id: string;
  url: string;
  filename: string;
  size: number;
  type: string;
}

interface AirtableRecord {
  id: string;
  fields: {
    Company?: string;
    Photos?: AirtableAttachment[];
    [key: string]: any;
  };
}

interface PhotoUploadResult {
  url: string;
  size: number;
  type: string;
  name: string;
}

interface MappingReport {
  success: number;
  failed: number;
  skipped: number;
  details: {
    company: string;
    status: "success" | "failed" | "skipped";
    reason?: string;
    photoCount?: number;
    productID?: string;
  }[];
}

// Fetch all records from Airtable
async function fetchAirtableRecords(): Promise<AirtableRecord[]> {
  const token = process.env.AIRTABLE_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableId = process.env.AIRTABLE_TABLE_ID;

  if (!token || !baseId || !tableId) {
    throw new Error(
      "Missing Airtable credentials. Please set AIRTABLE_TOKEN, AIRTABLE_BASE_ID, and AIRTABLE_TABLE_ID in .env.local"
    );
  }

  console.log("📡 Fetching records from Airtable...");

  const records: AirtableRecord[] = [];
  let offset: string | undefined;

  try {
    do {
      const url = `https://api.airtable.com/v0/${baseId}/${tableId}`;
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          offset,
          pageSize: 100,
        },
      });

      records.push(...response.data.records);
      offset = response.data.offset;

      console.log(
        `   Fetched ${records.length} records so far...`
      );
    } while (offset);

    console.log(`✓ Total records fetched: ${records.length}\n`);
    return records;
  } catch (error: any) {
    if (error.response) {
      throw new Error(
        `Airtable API Error: ${error.response.status} - ${error.response.data?.error?.message || error.message}`
      );
    }
    throw error;
  }
}

// Download photo from Airtable URL
async function downloadPhoto(url: string): Promise<Buffer> {
  try {
    const response = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 30000,
    });
    return Buffer.from(response.data);
  } catch (error: any) {
    throw new Error(`Failed to download photo from ${url}: ${error.message}`);
  }
}

// Upload photo to S3
async function uploadToS3(
  buffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  try {
    const uniqueFileName = `${Date.now()}-${fileName.replace(/[^a-z0-9.-]/gi, "_")}`;
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: uniqueFileName,
      Body: buffer,
      ContentType: contentType || "image/jpeg",
    };

    await s3.send(new PutObjectCommand(params));
    return `https://dq5rn3wzuzija.cloudfront.net/${uniqueFileName}`;
  } catch (error: any) {
    throw new Error(`Failed to upload to S3: ${error.message}`);
  }
}

// Find MongoDB product by company name
async function findProductByCompanyName(
  companyName: string
): Promise<{ productID: string; _id: string } | null> {
  try {
    const detail = await Detail.findOne({
      "contactDetails.companyName": {
        $regex: new RegExp(`^${companyName.trim()}$`, "i"),
      },
    }).lean() as any;

    if (!detail) {
      return null;
    }

    const product = await Product.findOne({
      productID: detail.productID,
    }).lean() as any;

    if (!product) {
      return null;
    }

    return {
      productID: product.productID,
      _id: product._id.toString(),
    };
  } catch (error: any) {
    console.error(`Error finding product for ${companyName}:`, error.message);
    return null;
  }
}

// Process photos for a single project
async function processProjectPhotos(
  companyName: string,
  photos: AirtableAttachment[],
  report: MappingReport
): Promise<void> {
  try {
    console.log(`\n📸 Processing: ${companyName}`);

    if (!photos || photos.length === 0) {
      console.log(`   ⏭️  No photos - skipping`);
      report.skipped++;
      report.details.push({
        company: companyName,
        status: "skipped",
        reason: "No photos in Airtable",
      });
      return;
    }

    const product = await findProductByCompanyName(companyName);

    if (!product) {
      console.log(`   ❌ Product not found in MongoDB`);
      report.failed++;
      report.details.push({
        company: companyName,
        status: "failed",
        reason: "Product not found in MongoDB",
      });
      return;
    }

    console.log(`   ✓ Found product: ${product.productID}`);

    const uploadedPhotos: PhotoUploadResult[] = [];

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];
      try {
        console.log(
          `   📥 Downloading photo ${i + 1}/${photos.length}: ${photo.filename}...`
        );
        const buffer = await downloadPhoto(photo.url);

        console.log(`   📤 Uploading to S3...`);
        const s3Url = await uploadToS3(buffer, photo.filename, photo.type);

        uploadedPhotos.push({
          url: s3Url,
          size: photo.size,
          type: photo.type,
          name: photo.filename,
        });

        console.log(`   ✓ Photo ${i + 1} uploaded successfully`);
      } catch (error: any) {
        console.error(
          `   ⚠️  Failed to process photo ${i + 1} (${photo.filename}):`,
          error.message
        );
      }
    }

    if (uploadedPhotos.length === 0) {
      console.log(`   ❌ No photos were uploaded successfully`);
      report.failed++;
      report.details.push({
        company: companyName,
        status: "failed",
        reason: "All photos failed to upload",
        productID: product.productID,
      });
      return;
    }

    console.log(`   💾 Saving to MongoDB...`);
    const photoDoc = await Photo.findOneAndUpdate(
      { productID: product.productID },
      { $push: { photos: { $each: uploadedPhotos } } },
      { upsert: true, new: true }
    );

    await Product.findOneAndUpdate(
      { productID: product.productID },
      { $set: { photoId: photoDoc._id } },
      { new: true }
    );

    console.log(
      `   ✅ Success! ${uploadedPhotos.length} photos mapped to ${product.productID}`
    );
    report.success++;
    report.details.push({
      company: companyName,
      status: "success",
      photoCount: uploadedPhotos.length,
      productID: product.productID,
    });
  } catch (error: any) {
    console.error(`   ❌ Error processing ${companyName}:`, error.message);
    report.failed++;
    report.details.push({
      company: companyName,
      status: "failed",
      reason: error.message,
    });
  }
}

// Main function
async function main() {
  console.log("🚀 Starting Airtable Photo Mapping Script (API Version)\n");

  const report: MappingReport = {
    success: 0,
    failed: 0,
    skipped: 0,
    details: [],
  };

  try {
    console.log("📡 Connecting to MongoDB...");
    await connectDB();
    console.log("✓ Connected to MongoDB\n");

    const records = await fetchAirtableRecords();

    for (const record of records) {
      const companyName = record.fields.Company?.trim();
      if (!companyName) {
        console.log("⏭️  Skipping record with no company name");
        report.skipped++;
        continue;
      }

      const photos = record.fields.Photos || [];
      await processProjectPhotos(companyName, photos, report);

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    console.log("\n" + "=".repeat(60));
    console.log("📊 FINAL REPORT");
    console.log("=".repeat(60));
    console.log(`✅ Successful: ${report.success}`);
    console.log(`❌ Failed: ${report.failed}`);
    console.log(`⏭️  Skipped: ${report.skipped}`);
    console.log(`📝 Total: ${records.length}`);
    console.log("=".repeat(60));

    const reportPath = path.join(
      process.cwd(),
      `photo-mapping-report-${Date.now()}.json`
    );
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📄 Detailed report saved to: ${reportPath}`);
  } catch (error: any) {
    console.error("\n❌ Fatal error:", error.message);
    process.exit(1);
  }
}

// Run the script
main();
*/
