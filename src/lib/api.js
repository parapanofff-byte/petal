/**
 * api.js — talks to the Petal Cloudflare Worker.
 * Every request carries Telegram's signed initData, which the Worker verifies,
 * so nobody can read or send on her behalf from outside Telegram.
 */
import { tg, inTelegram } from './telegram.js';

export function apiBase(settings) {
  const url = (settings?.apiUrl || import.meta.env?.VITE_API_URL || '').trim();
  return url.replace(/\/+$/, '');
}

export const apiAvailable = (settings) => inTelegram && !!apiBase(settings);

export async function apiCall(settings, action, body = {}) {
  const base = apiBase(settings);
  if (!base) return { ok: false, error: 'no_api' };
  if (!inTelegram) return { ok: false, error: 'not_in_telegram' };
  try {
    const res = await fetch(`${base}/api/${action}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-telegram-init-data': tg.initData },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ ok: false, error: `http_${res.status}` }));
    return data;
  } catch {
    return { ok: false, error: 'network' };
  }
}
