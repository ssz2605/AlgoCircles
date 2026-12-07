import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config, mock } from './config.js';
import { connectDb, disconnectDb } from './db.js';
import { errorHandler } from './middleware/index.js';
import authRoutes from './routes/auth.js';
import sessionRoutes from './routes/sessions.js';
import reportRoutes from './routes/reports.js';
import circleRoutes from './routes/circles.js';
import { User } from './models/User.js';
import { seedDemo } from './scripts/seedData.js';
import { resumeStuckReports } from './services/pipeline.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: config.clientUrl }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, mock }));
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/circles', circleRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

await connectDb();
if (mock.db && !(await User.exists({}))) {
  await seedDemo();
  console.log('Embedded DB was empty: seeded demo data (aisha@demo.dev / demo1234)');
}
await resumeStuckReports();
const server = app.listen(config.port, () => console.log(`API on http://localhost:${config.port}  mock=${JSON.stringify(mock)}`));

let closing = false;
for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    if (closing) return;
    closing = true;
    server.close();
    await disconnectDb().catch(() => {});
    process.exit(0);
  });
}
