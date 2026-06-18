# Airtable Photo Mapping Instructions

This guide will help you map photos from your Airtable to MongoDB projects.

## Prerequisites

- AWS credentials configured in `.env` file
- MongoDB connection string in `.env`
- Node.js and npm/bun installed

## Step 1: Export Airtable to CSV

1. Open your Airtable Projects table
2. Click the **"..."** menu (top right)
3. Select **"Download CSV"**
4. **Important**: Make sure these columns are included:
   - `Company` - The company name
   - `Photos` - The photos column (will export as URLs)
5. Save the file as `airtable-projects.csv` in the project root folder

### What the CSV will look like:

```csv
Company,Notes,Photos,Bills,Description,Involvement
Bobby's Farm,"This is a family friend...",https://dl.airtable.com/.attachments/photo1.jpg,,Bobby Srour's family farm,Originator Leads
Imani Properties,"This is an upcoming...",https://dl.airtable.com/.attachments/photo2.jpg,,Looking to build 3000 square foot greenhouse...,EPC Leads
```

**Note**: Airtable exports photo attachments as comma-separated URLs in the CSV.

## Step 2: Verify Your Environment

Make sure your `.env` file has these variables:

```env
# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_BUCKET_NAME=your_bucket_name

# MongoDB
MONGODB_URI=your_mongodb_connection_string
```

## Step 3: Run the Script

### Option A: Run directly with tsx

```bash
npx tsx src/scripts/map-airtable-photos.ts
```

### Option B: Add to package.json scripts

Add this to your `package.json`:

```json
{
  "scripts": {
    "map-photos": "tsx src/scripts/map-airtable-photos.ts"
  }
}
```

Then run:

```bash
npm run map-photos
```

## What the Script Does

1. ✅ Reads the CSV file
2. ✅ For each project with photos:
   - Finds the matching MongoDB product by company name
   - Downloads photos from Airtable URLs
   - Uploads photos to your S3 bucket
   - Creates/updates Photo documents in MongoDB
   - Links photos to products via `productID`
3. ✅ Generates a detailed report

## Expected Output

```
🚀 Starting Airtable Photo Mapping Script

📡 Connecting to MongoDB...
✓ Connected to MongoDB

📄 Reading CSV file...
✓ Found 246 rows in CSV

📸 Processing: Bobby's Farm
   ✓ Found product: 123456
   📥 Downloading photo 1/1...
   📤 Uploading to S3...
   ✓ Photo 1 uploaded successfully
   💾 Saving to MongoDB...
   ✅ Success! 1 photos mapped to 123456

📸 Processing: Imani Properties
   ✓ Found product: 789012
   📥 Downloading photo 1/1...
   📤 Uploading to S3...
   ✓ Photo 1 uploaded successfully
   💾 Saving to MongoDB...
   ✅ Success! 1 photos mapped to 789012

============================================================
📊 FINAL REPORT
============================================================
✅ Successful: 85
❌ Failed: 12
⏭️  Skipped: 149
📝 Total: 246
============================================================

📄 Detailed report saved to: photo-mapping-report-1733247895123.json
```

## Understanding the Report

- **Successful**: Photos were downloaded, uploaded to S3, and linked to MongoDB
- **Failed**: Could not match company name to MongoDB product, or photos failed to download/upload
- **Skipped**: Projects with no photos in Airtable

## Troubleshooting

### Error: "CSV file not found"
- Make sure `airtable-projects.csv` is in the project root (same folder as `package.json`)

### Error: "Product not found in MongoDB"
- The company name in Airtable doesn't exactly match the `companyName` in MongoDB
- Check the detailed report JSON file to see which companies failed
- You may need to update company names in either Airtable or MongoDB to match

### Error: "Failed to download photo"
- Airtable photo URLs may have expired
- Try re-exporting the CSV from Airtable

### Error: "Failed to upload to S3"
- Check your AWS credentials in `.env`
- Verify the S3 bucket name is correct
- Ensure your AWS user has S3 write permissions

## Testing First

To test with just a few projects:

1. Create a smaller CSV with only 5-10 rows: `airtable-projects-test.csv`
2. Modify the script to use the test file:
   ```typescript
   const csvPath = path.join(process.cwd(), "airtable-projects-test.csv");
   ```
3. Run the script
4. Check the results before running on all 246 projects

## After Running

1. Check the generated JSON report for any failures
2. Verify photos appear in the Pipeline view
3. Check a few projects in MongoDB to confirm photos are linked correctly

## Need Help?

If you encounter issues, check:
- The detailed JSON report file
- MongoDB to see if Photo documents were created
- S3 bucket to verify files were uploaded
- Console logs for specific error messages
