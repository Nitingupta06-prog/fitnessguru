import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Global cache for MongoDB connection in serverless environments
declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (cached!.conn) {
    console.log("📱 Using existing MongoDB connection");
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
    };

    console.log("🚀 Creating new MongoDB connection...");
    cached!.promise = mongoose.connect(MONGODB_URI, opts);
  }

  try {
    cached!.conn = await cached!.promise;
    console.log("✅ MongoDB connection established successfully");
    console.log("🗄️ Connected to database:", cached!.conn.connection.name);
  } catch (e) {
    cached!.promise = null;
    console.error("❌ MongoDB connection failed:", e);
    throw e;
  }

  return cached!.conn;
}

export default connectToDatabase;