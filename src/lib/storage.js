/**
 * storage.js — localStorage persistence, JSON backup and Telegram CloudStorage mirror.
 */
import { cloud, cloudAvailable } from './telegram.js';
import { isValidISO } from './cycleEngine.js';
import { makePairCode } from './syncCodec.js';

export const STORAGE_KEY = 'petal:v1';
const CLOUD_PREFIX = 'petal_';
const CLOUD_CHUNK = 3800; // CloudStorage values are limited to 4096 chars

export function defaultState({ lang = 'en', name = '' } = {}) {
  return {
    version: 1,
    onboarded: false,
    settings: {
      lang,
      name,
      role: null,                // 'her' | 'partner'
      apiUrl: '',                // Cloudflare Worker URL (defaults to VITE_API_URL)
      mode: 'track',
      periodLength: 5,
      cycleLength: 28,
      lutealLength: 14,
      botUsername: import.meta.env?.VITE_BOT_USERNAME || '',
      shareSymptoms: false,
      alertHour: 10,
      pairCode: makePairCode(),
    },
    periods: [],                 // [{ start, end, endAuto }]
    logs: {},                    // { 'YYYY-MM-DD': { symptoms: [], note: '' } }
    baseline: { menstrual: [], follicular: [], ovulation: [], luteal: [] },
    customWants: [],             // [{ id, text }]
    partner: { lastSyncPayload: null, lastSyncAt: null, invitedAt: null },
    remoteCache: null,           // last /api/me answer (his screen works offline)
    updatedAt: Date.now(),
  };
}

/** Light validation + migration for anything loaded from disk/backup. */
export function sanitize(raw, fallback = defaultState()) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.periods)) return null;
  const base = defaultState({ lang: raw.settings?.lang, name: raw.settings?.name });
  const out = {
    ...base,
    ...raw,
    settings: { ...base.settings, ...(raw.settings || {}) },
    baseline: { ...base.baseline, ...(raw.baseline || {}) },
    partner: { ...base.partner, ...(raw.partner || {}) },
    periods: raw.periods
      .filter((p) => p && isValidISO(p.start))
      .map((p) => ({ start: p.start, end: isValidISO(p.end) ? p.end : null, endAuto: !!p.endAuto })),
    logs: {},
    customWants: Array.isArray(raw.customWants) ? raw.customWants.filter((w) => w && w.text) : [],
  };
  for (const [d, v] of Object.entries(raw.logs || {})) {
    if (isValidISO(d) && v) out.logs[d] = { symptoms: Array.isArray(v.symptoms) ? v.symptoms : [], note: v.note || '' };
  }
  if (!out.settings.pairCode) out.settings.pairCode = fallback.settings.pairCode;
  // states saved before partner mode existed belong to her
  if (!out.settings.role && out.onboarded) out.settings.role = 'her';
  return out;
}

export function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveLocal(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* quota / private mode */ }
}

export function clearLocal() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}

// ── JSON backup ────────────────────────────────────────────
export function exportJSON(state) {
  return JSON.stringify({ app: 'petal', exportedAt: new Date().toISOString(), ...state }, null, 2);
}

export function importJSON(text) {
  try {
    const parsed = JSON.parse(text);
    return sanitize(parsed);
  } catch {
    return null;
  }
}

/** Browser download (works in browsers and Telegram Desktop; mobile clients may block it). */
export function downloadText(filename, text, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

// ── Telegram CloudStorage mirror (chunked) ─────────────────
export async function saveCloud(state) {
  if (!cloudAvailable()) return false;
  const json = JSON.stringify(state);
  const chunks = [];
  for (let i = 0; i < json.length; i += CLOUD_CHUNK) chunks.push(json.slice(i, i + CLOUD_CHUNK));
  try {
    const old = Number(await cloud.get(`${CLOUD_PREFIX}n`)) || 0;
    for (let i = 0; i < chunks.length; i++) await cloud.set(`${CLOUD_PREFIX}${i}`, chunks[i]);
    await cloud.set(`${CLOUD_PREFIX}n`, String(chunks.length));
    if (old > chunks.length) {
      const stale = [];
      for (let i = chunks.length; i < old; i++) stale.push(`${CLOUD_PREFIX}${i}`);
      await cloud.remove(stale);
    }
    return true;
  } catch {
    return false;
  }
}

export async function loadCloud() {
  if (!cloudAvailable()) return null;
  try {
    const n = Number(await cloud.get(`${CLOUD_PREFIX}n`)) || 0;
    if (!n) return null;
    const keys = Array.from({ length: n }, (_, i) => `${CLOUD_PREFIX}${i}`);
    const values = await cloud.getMany(keys);
    const json = keys.map((k) => values[k] || '').join('');
    return sanitize(JSON.parse(json));
  } catch {
    return null;
  }
}

export async function clearCloud() {
  if (!cloudAvailable()) return;
  try {
    const keys = (await cloud.keys()).filter((k) => k.startsWith(CLOUD_PREFIX));
    if (keys.length) await cloud.remove(keys);
  } catch { /* ignore */ }
}
