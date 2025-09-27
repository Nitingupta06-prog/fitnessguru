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
      serverSelectionTimeoutMS: 5000, // Reduced to 5 seconds
      socketTimeoutMS: 10000, // Reduced to 10 seconds
      connectTimeoutMS: 5000, // 5 seconds connection timeout
      maxPoolSize: 10, // Limit connection pool size
    };

    console.log("🚀 Creating new MongoDB connection...");
    console.log("🔗 Connection string:", MONGODB_URI.replace(/\/\/.*:.*@/, '//***:***@')); // Hide credentials in logs
    cached!.promise = mongoose.connect(MONGODB_URI, opts);
  }

  try {
    cached!.conn = await cached!.promise;
    console.log("✅ MongoDB connection established successfully");
    console.log("🗄️ Connected to database:", cached!.conn.connection.name);
    console.log("🌐 Connection host:", cached!.conn.connection.host);
  } catch (e) {
    cached!.promise = null;
    console.error("❌ MongoDB connection failed:", e);
    
    // Enhanced error messaging
    if (e instanceof Error) {
      if (e.message.includes('IP whitelist') || e.message.includes('not authorized')) {
        console.error("🚫 IP WHITELIST ERROR: Your IP address needs to be added to MongoDB Atlas");
        console.error("📝 Instructions: https://www.mongodb.com/docs/atlas/security-whitelist/");
      } else if (e.message.includes('authentication failed')) {
        console.error("🔑 AUTHENTICATION ERROR: Check your MongoDB credentials");
      } else if (e.message.includes('ENOTFOUND') || e.message.includes('getaddrinfo')) {
        console.error("🌐 DNS ERROR: Check your internet connection and MongoDB URI");
      }
    }
    
    throw e;
  }

  return cached!.conn;
}

export default connectToDatabase;