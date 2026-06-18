/**
 * Wrapper script to run photo mapping with proper environment loading
 * This ensures .env.local is loaded before the TypeScript script runs
 */

// Load environment variables first
require('dotenv').config({ path: '.env.local' });

// Verify critical environment variables
const requiredVars = [
  'DATABASE_URL',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'AWS_REGION',
  'AWS_BUCKET_NAME',
  'AIRTABLE_TOKEN',
  'AIRTABLE_BASE_ID',
  'AIRTABLE_TABLE_ID'
];

console.log('🔍 Checking environment variables...\n');

let missingVars = [];
requiredVars.forEach(varName => {
  if (process.env[varName]) {
    console.log(`✅ ${varName}: Set`);
  } else {
    console.log(`❌ ${varName}: Missing`);
    missingVars.push(varName);
  }
});

if (missingVars.length > 0) {
  console.error('\n❌ Missing environment variables:', missingVars.join(', '));
  console.error('\nPlease check your .env.local file in the project root.');
  console.error('Current directory:', process.cwd());
  process.exit(1);
}

console.log('\n✅ All environment variables loaded successfully!\n');
console.log('🚀 Starting photo mapping script...\n');

// Now run the TypeScript script
const { exec } = require('child_process');
const path = require('path');

const scriptPath = path.join(__dirname, 'src', 'scripts', 'map-airtable-photos-api.ts');
const command = `npx tsx "${scriptPath}"`;

const child = exec(command, {
  env: process.env, // Pass all environment variables
  maxBuffer: 1024 * 1024 * 10 // 10MB buffer for output
});

child.stdout.on('data', (data) => {
  process.stdout.write(data);
});

child.stderr.on('data', (data) => {
  process.stderr.write(data);
});

child.on('close', (code) => {
  if (code !== 0) {
    console.error(`\n❌ Script exited with code ${code}`);
    process.exit(code);
  }
  console.log('\n✅ Photo mapping completed!');
});
