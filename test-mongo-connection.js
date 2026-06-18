// Quick test to check MongoDB connection
require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

async function testConnection() {
  try {
    const dbUrl = process.env.DATABASE_URL;

    if (!dbUrl) {
      console.log('❌ DATABASE_URL environment variable is not set');
      console.log('Available env vars:', Object.keys(process.env).filter(k => k.includes('MONGO') || k.includes('DATABASE')));
      process.exit(1);
    }

    console.log('🔌 Attempting to connect to MongoDB...');
    console.log('📍 Using DATABASE_URL:', dbUrl.substring(0, 20) + '...');

    await mongoose.connect(dbUrl);
    console.log('✅ MongoDB Connected Successfully!');

    // Test a simple query
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📊 Available collections:', collections.map(c => c.name).join(', '));

    // Check products count
    const Product = mongoose.connection.db.collection('products');
    const productCount = await Product.countDocuments();
    console.log('📦 Total products in database:', productCount);

    await mongoose.connection.close();
    console.log('✅ Connection closed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
}

testConnection();
