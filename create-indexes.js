/**
 * Script to create MongoDB indexes for better query performance
 * Run this once to optimize database queries
 *
 * Usage: node create-indexes.js
 */

require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

async function createIndexes() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.DATABASE_URL, {
      serverSelectionTimeoutMS: 30000,
    });
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;

    // Create index on details collection for faster company name lookups
    console.log('📊 Creating index on details.contactDetails.companyName...');
    await db.collection('details').createIndex(
      { 'contactDetails.companyName': 1 },
      { name: 'companyName_search_idx' }
    );
    console.log('✅ Index created: companyName_search_idx\n');

    // Create index on details collection for productID lookups
    console.log('📊 Creating index on details.productID...');
    await db.collection('details').createIndex(
      { productID: 1 },
      { name: 'productID_idx', unique: true }
    );
    console.log('✅ Index created: productID_idx\n');

    // Create index on products collection for productID lookups
    console.log('📊 Creating index on products.productID...');
    await db.collection('products').createIndex(
      { productID: 1 },
      { name: 'product_productID_idx', unique: true }
    );
    console.log('✅ Index created: product_productID_idx\n');

    // Create index on photos collection for productID lookups
    console.log('📊 Creating index on photos.productID...');
    await db.collection('photos').createIndex(
      { productID: 1 },
      { name: 'photos_productID_idx' }
    );
    console.log('✅ Index created: photos_productID_idx\n');

    // List all indexes to verify
    console.log('📋 Current indexes on details collection:');
    const detailsIndexes = await db.collection('details').indexes();
    detailsIndexes.forEach(index => {
      console.log(`   - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    console.log('\n✅ All indexes created successfully!');
    console.log('\n🚀 Query performance should be significantly improved now.');
    console.log('You can now run: npm run map-photos-api\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating indexes:', error.message);
    process.exit(1);
  }
}

createIndexes();
