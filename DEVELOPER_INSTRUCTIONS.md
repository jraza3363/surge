# Photo Mapping Script - Developer Instructions (Airtable API Version)

## Overview
This script maps photos from Airtable to MongoDB projects by:
1. Fetching data directly from Airtable API (includes photo attachments)
2. Matching company names to MongoDB products
3. Downloading photos from Airtable URLs
4. Uploading photos to S3
5. Linking photos to projects in MongoDB

**Note:** This version uses the Airtable API directly, so **no CSV export is needed**.

---

## Prerequisites

### 1. Environment Setup
Create a `.env.local` file in the project root with:

```env
# Database
DATABASE_URL=your_mongodb_connection_string

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your_aws_bucket_name

# Airtable API
AIRTABLE_TOKEN=your_airtable_token
AIRTABLE_BASE_ID=your_airtable_base_id
AIRTABLE_TABLE_ID=your_airtable_table_id
```

### 2. Install Dependencies
```bash
npm install
```

---

## Step 1: Test Connections

Before running the photo mapping script, verify your connections work:

### Test MongoDB Connection:
```bash
node test-mongo-connection.js
```

**Expected output:**
```
✅ MongoDB Connected Successfully!
📊 Available collections: products, details, photos, ...
📦 Total products in database: XXX
```

### Test S3 Connection:
```bash
node test-s3-connection.js
```

**Expected output:**
```
✅ S3 Read Access: SUCCESS
✅ S3 Write Access: SUCCESS
📤 Test file uploaded: test-xxxxx.txt
```

**If either test fails, STOP and fix the credentials before proceeding.**

---

## Step 2: Run the Photo Mapping Script

### Command:
```bash
npm run map-photos-api
```

**No CSV export needed!** The script fetches data directly from Airtable API.

### What the script does:

1. ✅ Connects to Airtable API and fetches all records from the Projects table
2. ✅ For each record with photos:
   - Finds the MongoDB `Detail` document by matching `companyName`
   - Gets the `productID` from that detail
   - Downloads each photo from the Airtable attachment URL
   - Uploads to S3 bucket: `surge-project-files`
   - Creates/updates `Photo` document in MongoDB with:
     - `productID`
     - Array of photos: `[{ url, size, type, name }]`
   - Links the Photo to the Product via `photoId` field

### Expected Output:
```
🚀 Starting Airtable Photo Mapping Script (API Version)

📡 Connecting to MongoDB...
✓ Connected to MongoDB

📡 Fetching records from Airtable...
   Fetched 100 records so far...
   Fetched 200 records so far...
✓ Total records fetched: 246

📸 Processing: JFIRG LLC
   ✓ Found product: mdnaymur101-02b4456d
   📥 Downloading photo 1/1: roof-photo.jpg...
   📤 Uploading to S3...
   ✓ Photo 1 uploaded successfully
   💾 Saving to MongoDB...
   ✅ Success! 1 photos mapped to mdnaymur101-02b4456d

📸 Processing: Bobby's Farm
   ✓ Found product: 123456
   📥 Downloading photo 1/2: site-view.jpg...
   📤 Uploading to S3...
   ✓ Photo 1 uploaded successfully
   📥 Downloading photo 2/2: aerial-view.jpg...
   📤 Uploading to S3...
   ✓ Photo 2 uploaded successfully
   💾 Saving to MongoDB...
   ✅ Success! 2 photos mapped to 123456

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

---

## Step 3: Verify Results

### Check MongoDB:
1. Go to MongoDB Atlas → Browse Collections
2. Check `photos` collection - should see new documents
3. Check `products` collection - should see `photoId` references

### Check S3:
1. Go to AWS S3 Console
2. Open bucket: `surge-project-files`
3. Should see new photo files uploaded

### Check Application:
1. Open the Surge app
2. Go to Pipeline view
3. Projects should now show their photos

---

## Troubleshooting

### Error: "Product not found in MongoDB"
**Cause:** Company name in Airtable doesn't match MongoDB `companyName`

**Solution:**
- Check the detailed JSON report to see which companies failed
- Compare company names between Airtable and MongoDB
- Update names to match exactly (case-insensitive matching is used, but still needs to be exact)

### Error: "Failed to download photo"
**Cause:** Airtable attachment URL has expired or is inaccessible

**Solution:**
- Airtable API URLs are usually valid for a long time
- Verify the photo exists in Airtable
- Check network/firewall settings

### Error: "Failed to upload to S3"
**Cause:** AWS credentials invalid or permissions missing

**Solution:**
- Verify AWS credentials in `.env.local`
- Ensure IAM user has `s3:PutObject` permission on the bucket
- Run `node test-s3-connection.js` to verify

### Error: "MongoDB Connection Error"
**Cause:** Database URL incorrect or IP not whitelisted

**Solution:**
- Verify `DATABASE_URL` in `.env.local`
- Check MongoDB Atlas IP whitelist (add `0.0.0.0/0` for testing)
- Run `node test-mongo-connection.js` to verify

### Error: "Airtable API Error: 401"
**Cause:** Invalid Airtable token

**Solution:**
- Verify `AIRTABLE_TOKEN` in `.env.local`
- Check token hasn't expired
- Ensure token has `data.records:read` scope
- Ensure token has access to the base

### Error: "Airtable API Error: 404"
**Cause:** Invalid Base ID or Table ID

**Solution:**
- Verify `AIRTABLE_BASE_ID` and `AIRTABLE_TABLE_ID` in `.env.local`
- Check the Airtable URL to confirm IDs are correct

---

## Files Overview

### Scripts:
- `src/scripts/map-airtable-photos-api.ts` - Main photo mapping script (API version)
- `test-mongo-connection.js` - MongoDB connection test
- `test-s3-connection.js` - S3 connection test

### Documentation:
- `DEVELOPER_INSTRUCTIONS.md` - This file

### Configuration:
- `.env.local` - Credentials (create this file with values above)
- `package.json` - Contains `map-photos-api` script command

---

## Cost Estimate

For 10GB of photos (~3,333 photos at 3MB each):
- **Storage (S3):** ~$0.23/month
- **Upload (one-time):** ~$0.02
- **Data transfer:** Depends on usage, ~$0.85-$85/month
- **Airtable API:** Free for standard usage

**Total first year (with AWS Free Tier):** ~$1-2

---

## Advantages of API Version

✅ **No CSV export needed** - Fetch data directly from Airtable
✅ **Photo attachments included** - CSV exports don't include photo URLs
✅ **Always up-to-date** - Fetches current data from Airtable
✅ **More reliable** - No CSV formatting issues
✅ **Automatic pagination** - Handles large datasets automatically

---

## Support

If you encounter issues:
1. Check the detailed JSON report file for specific errors
2. Verify connections using test scripts
3. Review MongoDB data structure matches expectations
4. Check AWS CloudWatch logs for S3 errors
5. Check Airtable API status: https://status.airtable.com

---

## Success Criteria

✅ All connection tests pass
✅ Script runs without errors
✅ Photos appear in MongoDB `photos` collection
✅ Photos uploaded to S3 bucket
✅ Photos visible in Surge application Pipeline view

---

**Good luck! The script is ready to run.** 🚀
