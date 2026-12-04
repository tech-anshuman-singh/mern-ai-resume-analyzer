import mongoose from "mongoose";

/**
 * Checks whether Mongoose currently has an active MongoDB connection.
 * @returns {boolean}
 */
export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

/**
 * Connects to MongoDB Atlas using MONGODB_URI from environment variables.
 * Logs clear guidance if credentials are not configured yet without crashing the server.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes("<username>") || uri.includes("<cluster-url>")) {
    console.warn(
      "[DB] MONGODB_URI is not configured yet in backend/.env. Using in-memory fallback until MongoDB Atlas URI is set."
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[DB] MongoDB Atlas connection failed: ${error.message}`);
    console.warn("[DB] Falling back to in-memory storage for this session.");
    return false;
  }
}

