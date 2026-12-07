import { connectDb, disconnectDb } from '../db.js';
import { DEMO_PASSWORD, seedDemo } from './seedData.js';

await connectDb();
const { users } = await seedDemo();
console.log(`Seeded. Log in as ${users.join(', ')} (password: ${DEMO_PASSWORD})`);
await disconnectDb();
