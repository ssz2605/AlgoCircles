import { AccessToken } from 'livekit-server-sdk';
import { config, mock } from '../config.js';

/** Returns a LiveKit join token, or { mock: true } when LiveKit isn't configured. */
export async function roomToken(room: string, identity: string, name: string) {
  if (mock.livekit) return { mock: true as const };
  const at = new AccessToken(config.livekit.key, config.livekit.secret, { identity, name, ttl: '2h' });
  at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true, canPublishData: true });
  return { mock: false as const, url: config.livekit.url, token: await at.toJwt() };
}
