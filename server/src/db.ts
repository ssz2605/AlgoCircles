import fs from 'node:fs';
import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { config } from './config.js';

let mem: MongoMemoryServer | undefined;

/** Connects to MONGODB_URI, or to an embedded MongoDB persisted in ./.data when unset. */
export async function connectDb() {
  let uri = config.mongoUri;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    fs.mkdirSync('.data', { recursive: true });
    mem = await MongoMemoryServer.create({ instance: { dbPath: '.data', storageEngine: 'wiredTiger' } });
    uri = mem.getUri('algocircles');
  }
  await mongoose.connect(uri);
  return uri;
}

export async function disconnectDb() {
  // Flush to disk first: the embedded mongod can be killed hard on stop (Windows).
  if (mem) await mongoose.connection.db?.admin().command({ fsync: 1 }).catch(() => {});
  await mongoose.disconnect();
  await mem?.stop({ doCleanup: false });
}
