// import mongoose from "mongoose";

// interface MongooseConnection {
//   conn: typeof mongoose | null;
//   promise: Promise<typeof mongoose> | null;
// }

// declare global {
//   var mongoose: MongooseConnection | undefined;
// }

// const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASE_URL;

// if (!MONGODB_URI) {
//   throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
// }

// let cached = global.mongoose;

// if (!cached) {
//   cached = global.mongoose = { conn: null, promise: null };
// }

// export async function connectDB() {
//   if (cached?.conn) {
//     return cached.conn;
//   }

//   if (!cached?.promise) {
//     cached!.promise = mongoose.connect(MONGODB_URI!).then((mongoose) => {
//       cached!.conn = mongoose;
//       return mongoose;
//     });
//   }

//   try {
//     const mongoose = await cached!.promise;
//     return mongoose;
//   } catch (e) {
//     cached!.promise = null;
//     throw e;
//   }
// }

// lib/mongodb.ts
import { MongoClient } from "mongodb";

let client: MongoClient;

export async function getMongoClient() {
  if (!client) {
    client = await MongoClient.connect(process.env.DATABASE_URL || "");
  }
  return client;
}

export async function getDb() {
  const client = await getMongoClient();
  return client.db(); // or client.db('your_database_name')
}
