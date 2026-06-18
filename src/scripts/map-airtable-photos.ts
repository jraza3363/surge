// @ts-nocheck

/**
 * Script to map Airtable photos to MongoDB projects
 *
 * Prerequisites:
 * 1. Export Airtable to CSV with columns: "Company" and "Photos"
 * 2. Place CSV file in project root as "airtable-projects.csv"
 * 3. Make sure AWS credentials are set in .env
 *
 * Usage:
 * npx tsx src/scripts/map-airtable-photos.ts
 */

import fs from "fs";
import path from "path";
import axios from "axios";
import { parse } from "csv-parse/sync";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { connectDB } from "../lib/mongodb";
import Photo from "../model/photos";
import { Product } from "../model/product/product";
import Detail from "../model/details";

// Initialize S3 Client
const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

interface CSVRow {
  Company: string;
  Photos: string; // Comma-separated URLs from Airtable
  [key: string]: string;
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

/**
 * Download photo from Airtable URL
 */
async function downloadPhoto(url: string): Promise<Buffer> {
  try {
    const response = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 30000, // 30 second timeout
    });
    return Buffer.from(response.data);
  } catch (error: any) {
    throw new Error(`Failed to download photo from ${url}: ${error.message}`);
  }
}

/**
 * Upload photo to S3
 */
async function uploadToS3(
  buffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  try {
    const uniqueFileName = `${Date.now()}-${fileName}`;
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

/**
 * Get content type from URL
 */
function getContentType(url: string): string {
  const ext = url.split(".").pop()?.toLowerCase().split("?")[0];
  const contentTypes: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
  };
  return contentTypes[ext || "jpg"] || "image/jpeg";
}

/**
 * Parse CSV file using proper CSV parser for Airtable exports
 */
function parseCSV(filePath: string): CSVRow[] {
  const content = fs.readFileSync(filePath, "utf-8");

  const records = parse(content, {
    columns: true, // Use first row as header
    skip_empty_lines: true,
    trim: true,
    relax_quotes: true, // Handle Airtable's quote formatting
  });

  return records as CSVRow[];
}

/**
 * Find MongoDB product by company name
 */
async function findProductByCompanyName(
  companyName: string
): Promise<{ productID: string; _id: string } | null> {
  try {
    // First, find the detail with matching company name
    const detail = await Detail.findOne({
      "contactDetails.companyName": {
        $regex: new RegExp(`^${companyName.trim()}$`, "i"),
      },
    }).lean();

    if (!detail) {
      return null;
    }

    // Then find the product with this detail
    const product = await Product.findOne({
      productID: detail.productID,
    }).lean();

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

/**
 * Process photos for a single project
 */
async function processProjectPhotos(
  companyName: string,
  photoUrls: string[],
  report: MappingReport
): Promise<void> {
  try {
    console.log(`\n📸 Processing: ${companyName}`);

    // Skip if no photos
    if (photoUrls.length === 0) {
      console.log(`   ⏭️  No photos - skipping`);
      report.skipped++;
      report.details.push({
        company: companyName,
        status: "skipped",
        reason: "No photos in Airtable",
      });
      return;
    }

    // Find matching product in MongoDB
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

    // Process each photo
    const uploadedPhotos: PhotoUploadResult[] = [];

    for (let i = 0; i < photoUrls.length; i++) {
      const photoUrl = photoUrls[i];
      try {
        console.log(`   📥 Downloading photo ${i + 1}/${photoUrls.length}...`);
        const buffer = await downloadPhoto(photoUrl);
        const fileName = `${companyName.replace(/[^a-z0-9]/gi, "_")}_${i + 1}.jpg`;
        const contentType = getContentType(photoUrl);

        console.log(`   📤 Uploading to S3...`);
        const s3Url = await uploadToS3(buffer, fileName, contentType);

        uploadedPhotos.push({
          url: s3Url,
          size: buffer.length,
          type: contentType,
          name: fileName,
        });

        console.log(`   ✓ Photo ${i + 1} uploaded successfully`);
      } catch (error: any) {
        console.error(`   ⚠️  Failed to process photo ${i + 1}:`, error.message);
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

    // Create or update Photo document in MongoDB
    console.log(`   💾 Saving to MongoDB...`);
    const photoDoc = await Photo.findOneAndUpdate(
      { productID: product.productID },
      { $push: { photos: { $each: uploadedPhotos } } },
      { upsert: true, new: true }
    );

    // Link photo to product if not already linked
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

/**
 * Main function
 */
async function main() {
  console.log("🚀 Starting Airtable Photo Mapping Script\n");

  const report: MappingReport = {
    success: 0,
    failed: 0,
    skipped: 0,
    details: [],
  };

  try {
    // Connect to MongoDB
    console.log("📡 Connecting to MongoDB...");
    await connectDB();
    console.log("✓ Connected to MongoDB\n");

    // Read CSV file
    const csvPath = path.join(process.cwd(), "airtable-projects.csv");
    if (!fs.existsSync(csvPath)) {
      throw new Error(
        `CSV file not found at ${csvPath}\n` +
          "Please export your Airtable to CSV and save it as 'airtable-projects.csv' in the project root"
      );
    }

    console.log("📄 Reading CSV file...");
    const rows = parseCSV(csvPath);
    console.log(`✓ Found ${rows.length} rows in CSV\n`);

    // Process each row
    for (const row of rows) {
      const companyName = row.Company?.trim();
      if (!companyName) {
        console.log("⏭️  Skipping row with no company name");
        report.skipped++;
        continue;
      }

      // Parse photo URLs (Airtable exports attachments as URLs separated by commas)
      // Format can be: "url1, url2" or "url1 (filename.jpg), url2 (filename2.jpg)"
      const photoUrlsRaw = row.Photos?.trim() || "";
      const photoUrls = photoUrlsRaw
        .split(",")
        .map((url) => {
          // Extract URL from potential "url (filename)" format
          const match = url.trim().match(/^(https?:\/\/[^\s]+)/);
          return match ? match[1] : url.trim();
        })
        .filter((url) => url && url.startsWith("http"));

      await processProjectPhotos(companyName, photoUrls, report);

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Print final report
    console.log("\n" + "=".repeat(60));
    console.log("📊 FINAL REPORT");
    console.log("=".repeat(60));
    console.log(`✅ Successful: ${report.success}`);
    console.log(`❌ Failed: ${report.failed}`);
    console.log(`⏭️  Skipped: ${report.skipped}`);
    console.log(`📝 Total: ${rows.length}`);
    console.log("=".repeat(60));

    // Save detailed report to file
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
