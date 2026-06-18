// Quick test to check S3 connection
require('dotenv').config({ path: '.env.local' });
const { S3Client, ListObjectsV2Command, PutObjectCommand } = require('@aws-sdk/client-s3');

async function testS3Connection() {
  try {
    const s3 = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    const bucketName = process.env.AWS_BUCKET_NAME;

    if (!bucketName || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
      console.log('❌ AWS credentials not set');
      console.log('Required: AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_BUCKET_NAME');
      process.exit(1);
    }

    console.log('🔌 Testing S3 connection...');
    console.log('📦 Bucket:', bucketName);
    console.log('🌍 Region:', process.env.AWS_REGION);

    // Test listing objects (read permission)
    const listCommand = new ListObjectsV2Command({
      Bucket: bucketName,
      MaxKeys: 5,
    });

    const listResult = await s3.send(listCommand);
    console.log('✅ S3 Read Access: SUCCESS');
    console.log('📊 Sample files in bucket:', listResult.Contents?.length || 0);

    if (listResult.Contents && listResult.Contents.length > 0) {
      console.log('   First file:', listResult.Contents[0].Key);
    }

    // Test upload (write permission)
    const testFileName = `test-${Date.now()}.txt`;
    const uploadCommand = new PutObjectCommand({
      Bucket: bucketName,
      Key: testFileName,
      Body: Buffer.from('Test upload from connection script'),
      ContentType: 'text/plain',
    });

    await s3.send(uploadCommand);
    console.log('✅ S3 Write Access: SUCCESS');
    console.log('📤 Test file uploaded:', testFileName);

    console.log('\n🎉 S3 connection fully working!');
    process.exit(0);
  } catch (error) {
    console.error('❌ S3 Connection Error:', error.message);
    process.exit(1);
  }
}

testS3Connection();
