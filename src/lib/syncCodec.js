/**
 * syncCodec.js — encodes the cycle forecast into a Telegram deep-link payload.
 *
 * Telegram `?start=` payloads allow only [A-Za-z0-9_-] and max 64 chars, so
 * this is a compact underscore-separated format shared by the app and the bot.
 *
 * Commands:
 *   s_<code>_<last>_<next>_<cyc>_<per>_<flags>_<tzQ>_<hour>_<lut>_<symDate>_<mask>
 *       her: connect (first time) + sync forecast
 *   p_<code>          partner: accept invite
 *   w_<id>            her: send a predefined "want" through the bot
 *   c_<base64url>     her: send a custom want (short text)
 */

import { symptomsToMask, maskToSymptoms } from './cycleEngine.js';

export const MAX_PAYLOAD = 64;

const compactDate = (iso) => iso.replace(/-/g, '');
const expandDate = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;

/** Random pairing code, 8 chars [a-z0-9]. */
export function makePairCode() {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
  let out = '';
  const rnd = new Uint8Array(8);
  globalThis.crypto.getRandomValues(rnd); // Web Crypto: browsers + Node 19+
  for (const b of rnd) out += alphabet[b % alphabet.length];
  return out;
}

/**
 * @param {object} d
 * @param {string} d.code        pairing code
 * @param {string} d.lastStart   ISO
 * @param {string} d.nextStart   ISO
 * @param {number} d.avgCycle
 * @param {number} d.avgPeriod
 * @param {number} d.luteal
 * @param {boolean} d.shareSymptoms
 * @param {'en'|'ru'} d.lang
 * @param {number} d.tzOffset    minutes east of UTC (e.g. Moscow = 180)
 * @param {number} d.alertHour   local hour 0–23 for scheduled alerts
 * @param {string|null} d.symptomDate ISO date of the shared symptoms
 * @param {string[]} d.symptoms
 */
export function encodeSync(d) {
  const flags = (d.shareSymptoms ? 1 : 0) | (d.lang === 'ru' ? 2 : 0);
  // time-zone offset in quarter hours, shifted to be non-negative (UTC-12 … UTC+14)
  const tzQ = Math.round(d.tzOffset / 15) + 48;
  const share = d.shareSymptoms && d.symptomDate && d.symptoms?.length;
  const symDate = share ? d.symptomDate.slice(5).replace('-', '') : '0000';
  const mask = share ? symptomsToMask(d.symptoms) : 0;
  const parts = [
    's', d.code, compactDate(d.lastStart), compactDate(d.nextStart),
    clamp(d.avgCycle, 10, 99), clamp(d.avgPeriod, 1, 15), flags,
    String(clamp(tzQ, 0, 99)).padStart(2, '0'),
    String(clamp(d.alertHour ?? 10, 0, 23)).padStart(2, '0'),
    clamp(d.luteal || 14, 8, 20), symDate, mask.toString(16).padStart(4, '0'),
  ];
  const payload = parts.join('_');
  if (payload.length > MAX_PAYLOAD) throw new Error(`sync payload too long (${payload.length})`);
  return payload;
}

/** Returns null if the payload is not a valid sync command. */
export function decodeSync(payload) {
  const p = String(payload).split('_');
  if (p[0] !== 's' || p.length !== 12) return null;
  const [, code, last, next, cyc, per, flags, tzQ, hour, lut, symDate, mask] = p;
  if (!/^[a-z0-9]{8}$/.test(code) || !/^\d{8}$/.test(last) || !/^\d{8}$/.test(next)) return null;
  const f = Number(flags) || 0;
  const lastStart = expandDate(last);
  const nextStart = expandDate(next);
  let symptomDate = null;
  if (symDate !== '0000' && /^\d{4}$/.test(symDate)) {
    // pick the year that puts the symptom date closest to lastStart..nextStart
    const y = Number(nextStart.slice(0, 4));
    const candidates = [y - 1, y, y + 1].map((yy) => `${yy}-${symDate.slice(0, 2)}-${symDate.slice(2)}`);
    symptomDate = candidates.reduce((best, c) =>
      Math.abs(Date.parse(c) - Date.parse(nextStart)) < Math.abs(Date.parse(best) - Date.parse(nextStart)) ? c : best);
  }
  return {
    code,
    lastStart,
    nextStart,
    avgCycle: Number(cyc),
    avgPeriod: Number(per),
    shareSymptoms: !!(f & 1),
    lang: f & 2 ? 'ru' : 'en',
    tzOffset: (Number(tzQ) - 48) * 15,
    alertHour: Number(hour),
    luteal: Number(lut),
    symptomDate,
    symptoms: maskToSymptoms(parseInt(mask, 16) || 0),
  };
}

export const invitePayload = (code) => `p_${code}`;
export const wantPayload = (id) => `w_${id}`;

/** Custom want text → base64url. Returns null when it doesn't fit in a link. */
export function customWantPayload(text) {
  const bytes = new TextEncoder().encode(text.trim());
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const payload = `c_${b64}`;
  return payload.length <= MAX_PAYLOAD ? payload : null;
}

export function decodeCustomWant(payload) {
  if (!payload.startsWith('c_')) return null;
  const b64 = payload.slice(2).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function botLink(botUsername, payload) {
  const name = String(botUsername || '').replace(/^@/, '').trim();
  return `https://t.me/${name}${payload ? `?start=${payload}` : ''}`;
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, Math.round(Number(n) || lo)));
}
