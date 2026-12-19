/**
 * syncCodec.js — pairing code + Telegram invite links.
 * Her forecast now syncs through the Cloudflare Worker API (see sync.js / api.js);
 * the only deep link left is the partner invite:  t.me/<bot>?start=p_<code>
 */


/** Random pairing code, 8 chars [a-z0-9]. */
export function makePairCode() {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
  let out = '';
  const rnd = new Uint8Array(8);
  globalThis.crypto.getRandomValues(rnd); // Web Crypto: browsers + Node 19+
  for (const b of rnd) out += alphabet[b % alphabet.length];
  return out;
}

export const invitePayload = (code) => `p_${code}`;

export function botLink(botUsername, payload) {
  const name = String(botUsername || '').replace(/^@/, '').trim();
  return `https://t.me/${name}${payload ? `?start=${payload}` : ''}`;
}
