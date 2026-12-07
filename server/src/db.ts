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
  await mongoose.disconnect();
  await mem?.stop({ doCleanup: false });
}
