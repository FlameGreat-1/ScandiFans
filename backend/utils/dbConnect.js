import mongoose from "mongoose";

let isConnected = false;

const dbConnect = async () => {
  if (isConnected) return;

  const uri = process.env.MONGODB_URI;

  // : "mongodb+srv://RealEstate:RealEstate@realestate.n8dpbzv.mongodb.net/ScandiFans?retryWrites=true&w=majority&appName=RealEstate";

  try {
    const db = await mongoose.connect(uri, {
      dbName: "ScandiFans",
      maxPoolSize: 5,        // Limit connections for 1 vCPU
      minPoolSize: 1,        // Minimum connections to maintain
      maxIdleTimeMS: 30000,  // Close connections after 30s of inactivity
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000, // Socket timeout
    });

    isConnected = true;
    console.log("MongoDB connected successfully");
    
    // connection event listeners for monitoring
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
      isConnected = false;
    });

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      isConnected = false;
    });

  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    isConnected = false;
    throw new Error("Failed to connect to database");
  }
};

export default dbConnect;
