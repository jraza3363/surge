import mongoose from "mongoose";
export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL || "", {
      serverSelectionTimeoutMS: 30000, // 30 seconds
      socketTimeoutMS: 60000, // 60 seconds
      bufferCommands: false, // Disable buffering
    });
    console.log("MongoDB Connected");
  } catch (err) {
    console.log("error connecting to mongoDB", err);
  }
};
