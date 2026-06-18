/**
 * Script to migrate notes from Airtable to MongoDB
 *
 * This script fetches notes from Airtable API and saves them to MongoDB.
 * Notes are matched to projects by company name.
 *
 * Prerequisites:
 * 1. Airtable Personal Access Token in .env.local
 * 2. MongoDB connection string in .env.local
 *
 * Usage:
 * npm run migrate-notes
 */

// Load environment variables from .env.local
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

import axios from "axios";
import { connectDB } from "../lib/mongodb";
import Notes from "../model/notes";
import Detail from "../model/details";
import { Product } from "../model/product/product";

interface AirtableRecord {
  id: string;
  fields: {
    Company?: string;
    Notes?: string;
    [key: string]: any;
  };
}

interface MigrationReport {
  success: number;
  failed: number;
  skipped: number;
  details: {
    company: string;
    status: "success" | "failed" | "skipped";
    reason?: string;
    productID?: string;
    noteLength?: number;
  }[];
}

/**
 * Fetch all records from Airtable
 */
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

      console.log(`   Fetched ${records.length} records so far...`);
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

/**
 * Find MongoDB product by company name
 */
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

/**
 * Save notes to MongoDB
 */
async function saveNotesToMongoDB(
  productID: string,
  notes: string
): Promise<void> {
  try {
    // Update Notes collection
    await Notes.findOneAndUpdate(
      { projectId: productID },
      {
        $set: {
          projectNotes: notes,
          internalNotes: "",
          lastUpdated: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    // Also update Detail collection to keep in sync
    await Detail.findOneAndUpdate(
      { productID: productID },
      {
        $set: {
          "notes.projectNotes": notes,
          "notes.lastUpdated": new Date(),
        },
      },
      { upsert: false }
    );

    console.log(`   💾 Notes saved successfully`);
  } catch (error: any) {
    throw new Error(`Failed to save notes: ${error.message}`);
  }
}

/**
 * Process notes for a single project
 */
async function processProjectNotes(
  companyName: string,
  notes: string | undefined,
  report: MigrationReport
): Promise<void> {
  try {
    console.log(`\n📝 Processing: ${companyName}`);

    // Skip if no notes
    if (!notes || notes.trim() === "") {
      console.log(`   ⏭️  No notes - skipping`);
      report.skipped++;
      report.details.push({
        company: companyName,
        status: "skipped",
        reason: "No notes in Airtable",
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

    // Save notes to MongoDB
    await saveNotesToMongoDB(product.productID, notes.trim());

    console.log(`   ✅ Success! Notes migrated to ${product.productID}`);
    report.success++;
    report.details.push({
      company: companyName,
      status: "success",
      productID: product.productID,
      noteLength: notes.trim().length,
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
  console.log("🚀 Starting Airtable Notes Migration Script\n");

  const report: MigrationReport = {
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

    // Fetch records from Airtable
    const records = await fetchAirtableRecords();

    // Process each record
    for (const record of records) {
      const companyName = record.fields.Company?.trim();
      if (!companyName) {
        console.log("⏭️  Skipping record with no company name");
        report.skipped++;
        continue;
      }

      const notes = record.fields.Notes;
      await processProjectNotes(companyName, notes, report);

      // Delay to avoid overwhelming MongoDB
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Print final report
    console.log("\n" + "=".repeat(60));
    console.log("📊 FINAL REPORT");
    console.log("=".repeat(60));
    console.log(`✅ Successful: ${report.success}`);
    console.log(`❌ Failed: ${report.failed}`);
    console.log(`⏭️  Skipped: ${report.skipped}`);
    console.log(`📝 Total: ${records.length}`);
    console.log("=".repeat(60));

    // Save detailed report to file
    const reportPath = path.join(
      process.cwd(),
      `notes-migration-report-${Date.now()}.json`
    );
    const fs = require("fs");
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📄 Detailed report saved to: ${reportPath}`);
  } catch (error: any) {
    console.error("\n❌ Fatal error:", error.message);
    process.exit(1);
  }
}

// Run the script
main();
