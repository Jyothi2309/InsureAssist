import mongoose from 'mongoose';

/**
 * Global cache for Mongoose connection.
 * In serverless environments (like Vercel), module-level variables can be
 * preserved between invocations, preventing duplicate database connections.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Listen for connection events to safely invalidate cached state
mongoose.connection.on('disconnected', () => {
  cached.conn = null;
  cached.promise = null;
});

mongoose.connection.on('error', (err) => {
  console.error(`❌ [Database Error]: ${err.message}`);
  cached.conn = null;
  cached.promise = null;
});

/**
 * Connect to MongoDB with connection caching for both local development
 * and Vercel serverless execution.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.trim() === '') {
    console.warn(
      '⚠️  [Database Warning]: MONGODB_URI is not set in backend/.env. Express server will run, but database is disconnected.'
    );
    return null;
  }

  // If already connected and ready, return existing connection
  if (mongoose.connection.readyState === 1) {
    cached.conn = mongoose.connection;
    return cached.conn;
  }

  // If no connection promise is currently in flight, create one
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // Fail fast if disconnected instead of buffering requests
      dbName: 'insureassist', // Explicitly target the insureassist database in Atlas
    };

    cached.promise = mongoose
      .connect(uri, opts)
      .then((mongooseInstance) => {
        console.log(
          `✅ [Database]: MongoDB Atlas connected successfully (${mongooseInstance.connection.host}/${mongooseInstance.connection.name})`
        );
        cached.conn = mongooseInstance.connection;
        return mongooseInstance.connection;
      })
      .catch((err) => {
        console.error(`❌ [Database Error]: Failed to connect to MongoDB Atlas: ${err.message}`);
        cached.promise = null; // Reset so subsequent requests can retry
        cached.conn = null;
        return null;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    cached.conn = null;
    return null;
  }

  return cached.conn;
}

/**
 * Returns the current live status of the database connection.
 * Maps Mongoose readyState integers (0, 1, 2, 3) to readable text.
 * Sensitive credentials and connection strings are strictly omitted.
 */
export function getDatabaseStatus() {
  const state = mongoose.connection.readyState;

  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const status = stateMap[state] || 'unknown';

  return {
    status,
    host: state === 1 ? mongoose.connection.host : null,
    databaseName: state === 1 ? (mongoose.connection.name || 'insureassist') : null,
  };
}

/**
 * Performs a harmless ping to verify read/write database reachability.
 */
export async function pingDatabase() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return false;
  }
  try {
    const result = await mongoose.connection.db.admin().ping();
    return Boolean(result && result.ok === 1);
  } catch (err) {
    return false;
  }
}
