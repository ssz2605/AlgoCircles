import 'dotenv/config';

const e = process.env;
export const config = {
  port: Number(e.PORT ?? 4000),
  clientUrl: e.CLIENT_URL || 'http://localhost:5173',
  mongoUri: e.MONGODB_URI || '',
  jwtSecret: e.JWT_SECRET || 'dev-only-insecure-secret',
  openaiKey: e.OPENAI_API_KEY || '',
  anthropicKey: e.ANTHROPIC_API_KEY || '',
  anthropicModel: e.ANTHROPIC_MODEL || 'claude-opus-5-5',
  anthropicFallbacks: (e.ANTHROPIC_FALLBACKS || 'default') !== 'off',
  livekit: { url: e.LIVEKIT_URL || '', key: e.LIVEKIT_API_KEY || '', secret: e.LIVEKIT_API_SECRET || '' },
  uploadDir: e.UPLOAD_DIR || 'uploads',
};

/** A service runs in mock mode when its credentials are missing. */
export const mock = {
  db: !config.mongoUri,
  whisper: !config.openaiKey,
  llm: !config.anthropicKey,
  livekit: !(config.livekit.url && config.livekit.key && config.livekit.secret),
};

if (!e.JWT_SECRET && e.NODE_ENV === 'production') throw new Error('JWT_SECRET is required in production');
