import { MongoClient } from "mongodb";

/*
 * One shared MongoDB connection for the whole server process.
 * MONGODB_URI — local: mongodb://127.0.0.1:27017 · live: your MongoDB Atlas link
 */
const g = globalThis;

export function isDbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  if (!g.__ctmMongo) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000,
      connectTimeoutMS: 4000,
    });
    g.__ctmMongo = client.connect().catch((err) => {
      g.__ctmMongo = null; // retry on the next call
      throw err;
    });
  }
  const client = await g.__ctmMongo;
  return client.db(process.env.MONGODB_DB || "cybertricksmedia");
}
