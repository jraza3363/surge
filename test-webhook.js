// Test script to manually update the database
const { MongoClient } = require('mongodb');

async function updateTenPercentPaid() {
  const client = new MongoClient('mongodb://localhost:27017');
  
  try {
    await client.connect();
    const db = client.db('surge-new');
    const collection = db.collection('finalcontracts');
    
    // First, let's see what collections exist
    const collections = await db.listCollections().toArray();
    console.log('Available collections:', collections.map(c => c.name));
    
    // Try different collection names
    const possibleCollections = ['finalcontracts', 'finalcontract', 'FinalContract'];
    
    for (const collName of possibleCollections) {
      const coll = db.collection(collName);
      const count = await coll.countDocuments({ projectId: 'mdnaymur101-ab82186b' });
      console.log(`Collection ${collName}: ${count} documents found`);
      
      if (count > 0) {
        const doc = await coll.findOne({ projectId: 'mdnaymur101-ab82186b' });
        console.log(`Found document in ${collName}:`, {
          projectId: doc.projectId,
          contractAgreementSigned: doc.contractAgreementSigned,
          tenPercentPaid: doc.tenPercentPaid
        });
        
        // Update the document
        const result = await coll.updateOne(
          { projectId: 'mdnaymur101-ab82186b' },
          { $set: { tenPercentPaid: true } }
        );
        console.log(`Update result for ${collName}:`, result);
        break;
      }
    }
    
    const result = await collection.updateOne(
      { projectId: 'mdnaymur101-ab82186b' },
      { $set: { tenPercentPaid: true } }
    );
    
    console.log('Update result:', result);
    
    // Check the updated document
    const doc = await collection.findOne({ projectId: 'mdnaymur101-ab82186b' });
    console.log('Updated document:', {
      projectId: doc.projectId,
      contractAgreementSigned: doc.contractAgreementSigned,
      tenPercentPaid: doc.tenPercentPaid
    });
    
  } finally {
    await client.close();
  }
}

updateTenPercentPaid().catch(console.error);
