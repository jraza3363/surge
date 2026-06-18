// Debug script to check environment variables
require('dotenv').config({ path: '.env.local' });

console.log('🔍 Environment Variable Check\n');
console.log('Current directory:', process.cwd());
console.log('\n📁 Looking for .env.local file...');

const fs = require('fs');
const path = require('path');
const envPath = path.join(process.cwd(), '.env.local');

if (fs.existsSync(envPath)) {
  console.log('✅ .env.local file found at:', envPath);
  console.log('\n📋 File contents:');
  console.log(fs.readFileSync(envPath, 'utf-8'));
} else {
  console.log('❌ .env.local file NOT found at:', envPath);
  console.log('\n💡 Please create .env.local file in the project root directory');
}

console.log('\n🔐 Environment Variables:');
console.log('DATABASE_URL:', process.env.DATABASE_URL ? '✅ Set' : '❌ Not set');
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? '✅ Set' : '❌ Not set');
console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? '✅ Set' : '❌ Not set');
console.log('AWS_REGION:', process.env.AWS_REGION ? '✅ Set' : '❌ Not set');
console.log('AWS_BUCKET_NAME:', process.env.AWS_BUCKET_NAME ? '✅ Set' : '❌ Not set');
console.log('AIRTABLE_TOKEN:', process.env.AIRTABLE_TOKEN ? '✅ Set' : '❌ Not set');
console.log('AIRTABLE_BASE_ID:', process.env.AIRTABLE_BASE_ID ? '✅ Set' : '❌ Not set');
console.log('AIRTABLE_TABLE_ID:', process.env.AIRTABLE_TABLE_ID ? '✅ Set' : '❌ Not set');

console.log('\n✨ If all variables show "✅ Set", you\'re good to go!');
console.log('If any show "❌ Not set", check your .env.local file.');
