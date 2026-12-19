/**
 * ics.js — builds an iCalendar file with "period in 3 days" warnings.
 *
 * Inside Telegram's mobile web view, file downloads are often blocked, so the
 * app opens its own URL in the system browser with the dates in the #hash;
 * main.jsx detects "#ics=" and shows a one-tap download page there.
 */
import { addDays } from './cycleEngine.js';

const pad = (n) => String(n).padStart(2, '0');
const stamp = () => {
  const d = new Date();
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
};
const compact = (iso) => iso.replace(/-/g, '');
const esc = (s) => String(s).replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

const TEXT = {
  en: {
    warn: '🌸 Period in ~3 days',
    warnDesc: 'Predicted by Petal. Pack supplies, plan rest, and remember to log it in the app.',
    due: '🩸 Period expected',
    dueDesc: 'Predicted start date (Petal).',
  },
  ru: {
    warn: '🌸 Месячные примерно через 3 дня',
    warnDesc: 'Прогноз Petal. Положи средства гигиены в сумку, запланируй отдых и отметь начало в приложении.',
    due: '🩸 Ожидаются месячные',
    dueDesc: 'Прогноз начала (Petal).',
  },
};

/**
 * @param {string[]} starts predicted period starts (ISO)
 * @param {'en'|'ru'} lang
 * @param {number} hour local hour for the reminder
 */
export function buildIcs(starts, lang = 'en', hour = 10) {
  const tx = TEXT[lang] || TEXT.en;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Petal//Cycle for two//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];
  const now = stamp();
  for (const start of starts) {
    const warn = addDays(start, -3);
    // Floating local time (no Z) → shows at `hour` in whatever zone the phone is in.
    lines.push(
      'BEGIN:VEVENT',
      `UID:petal-warn-${start}@petal`,
      `DTSTAMP:${now}`,
      `DTSTART:${compact(warn)}T${pad(hour)}0000`,
      `DTEND:${compact(warn)}T${pad(hour)}1500`,
      `SUMMARY:${esc(tx.warn)}`,
      `DESCRIPTION:${esc(tx.warnDesc)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(tx.warn)}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
      'BEGIN:VEVENT',
      `UID:petal-due-${start}@petal`,
      `DTSTAMP:${now}`,
      `DTSTART;VALUE=DATE:${compact(start)}`,
      `DTEND;VALUE=DATE:${compact(addDays(start, 1))}`,
      `SUMMARY:${esc(tx.due)}`,
      `DESCRIPTION:${esc(tx.dueDesc)}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/** Hash payload for the external-browser download page. */
export const icsHash = (starts, lang, hour) =>
  `#ics=${starts.map(compact).join('.')}~${lang}~${hour}`;

export function parseIcsHash(hash) {
  const m = /^#ics=([\d.]+)~(en|ru)~(\d{1,2})$/.exec(hash || '');
  if (!m) return null;
  const starts = m[1].split('.').filter((s) => /^\d{8}$/.test(s))
    .map((s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}`);
  return { starts, lang: m[2], hour: Number(m[3]) };
}
