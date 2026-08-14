import mongoose from "mongoose";

declare global {
  var _mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
    memUri?: string;
  } | undefined;
}

const cached = global._mongoose ?? (global._mongoose = { conn: null, promise: null });

async function resolveUri(): Promise<string> {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  if (cached.memUri) return cached.memUri;
  if (process.env.NODE_ENV === "production" && process.env.LP_ALLOW_MEMORY_DB !== "1") {
    throw new Error(
      "MONGODB_URI is not set. Serverless hosts (Vercel) have no persistent disk, so the " +
        "embedded dev database can't run there. Create a free MongoDB Atlas cluster and set " +
        "MONGODB_URI (and AUTH_SECRET) in your hosting provider's environment variables."
    );
  }
  if (process.env.VERCEL) {
    throw new Error(
      "MONGODB_URI is not set. On Vercel, add it under Project → Settings → Environment Variables."
    );
  }
  // Development fallback: spin up an embedded MongoDB persisted to ./data/db
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const fs = await import("fs");
  fs.mkdirSync("./data/db", { recursive: true });
  const mem = await MongoMemoryServer.create({
    instance: { dbPath: "./data/db", storageEngine: "wiredTiger", port: 27817 },
  });
  cached.memUri = mem.getUri("learning-platform");
  return cached.memUri;
}

export async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = (async () => {
      const uri = await resolveUri();
      return mongoose.connect(uri, { bufferCommands: false });
    })();
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
}
