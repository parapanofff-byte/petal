#!/usr/bin/env node
/**
 * Petal partner bot: runs on a GitHub Actions schedule (no server needed).
 *
 * Every run it:
 *   1. Pulls new messages with getUpdates (Telegram keeps them for 24 h).
 *   2. Handles deep links:  /start s_…  (her: connect + sync cycle)
 *                           /start p_…  (him: accept invite)
 *                           /start w_… / c_…  (her: send a wish to him)
 *      and the commands /status, /lang, /unlink, /help.
 *   3. Sends today's scheduled alerts (4 per cycle for him + her 3-day warning).
 *   4. Saves its state AES-256-GCM-encrypted to bot/state.enc (committed by the workflow).
 *
 * Env: BOT_TOKEN (required), STATE_KEY (required, any long random string),
 *      STATE_FILE (default bot/state.enc), TELEGRAM_API (for tests),
 *      NOW (ISO timestamp override, for tests), MINI_APP_URL (optional button link)
 *
 * Zero dependencies: Node 20+ (global fetch + node:crypto).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  diffDays, isoAtOffset, forecastFromSync, alertsForDate, dayInfo,
} from '../src/lib/cycleEngine.js';
import { decodeSync, decodeCustomWant } from '../src/lib/syncCodec.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const KB = JSON.parse(readFileSync(join(HERE, '../src/data/cycleKnowledgeBase.json'), 'utf8'));

const TOKEN = process.env.BOT_TOKEN;
const STATE_KEY = process.env.STATE_KEY;
const STATE_FILE = process.env.STATE_FILE || join(HERE, 'state.enc');
const API = process.env.TELEGRAM_API || 'https://api.telegram.org';
const MINI_APP_URL = process.env.MINI_APP_URL || '';
const NOW = process.env.NOW ? Date.parse(process.env.NOW) : Date.now();
const HEARTBEAT_DAYS = 6; // commit at least weekly so GitHub never auto-disables the schedule

if (!TOKEN || !STATE_KEY) {
  console.error('BOT_TOKEN and STATE_KEY must be set (GitHub → Settings → Secrets → Actions).');
  process.exit(1);
}

// ───────────────────────────── state (encrypted) ─────────────────────────────

const key = createHash('sha256').update(STATE_KEY).digest();

function emptyState() {
  return { v: 1, offset: 0, couples: {}, users: {}, sent: {}, heartbeat: 0 };
}

function loadState() {
  if (!existsSync(STATE_FILE)) return emptyState();
  const raw = readFileSync(STATE_FILE, 'utf8').trim();
  if (!raw) return emptyState();
  const buf = Buffer.from(raw, 'base64');
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const data = buf.subarray(28);
  const d = createDecipheriv('aes-256-gcm', key, iv);
  d.setAuthTag(tag);
  const json = Buffer.concat([d.update(data), d.final()]).toString('utf8');
  return { ...emptyState(), ...JSON.parse(json) };
}

function saveState(state) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([c.update(JSON.stringify(state), 'utf8'), c.final()]);
  writeFileSync(STATE_FILE, `${Buffer.concat([iv, c.getAuthTag(), data]).toString('base64')}\n`);
}

// ───────────────────────────── Telegram API ─────────────────────────────

async function tg(method, body = {}) {
  const res = await fetch(`${API}/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
  if (!json.ok) throw new Error(`${method}: ${json.description}`);
  return json.result;
}

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

async function send(chatId, html, extra = {}) {
  try {
    await tg('sendMessage', { chat_id: chatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
    return true;
  } catch (e) {
    console.warn(`send to ${chatId} failed: ${e.message}`);
    return false;
  }
}

const appButton = (lang) => (MINI_APP_URL
  ? { reply_markup: { inline_keyboard: [[{ text: lang === 'ru' ? '🌸 Открыть Petal' : '🌸 Open Petal', web_app: { url: MINI_APP_URL } }]] } }
  : {});

// ───────────────────────────── texts ─────────────────────────────

const T = {
  en: {
    help: 'I’m the Petal partner bot 🌸\n\n<b>She</b> connects from the Petal app (Partner tab → “Connect me & sync”).\n<b>He</b> joins via the invite link she sends.\n\nCommands:\n/status: current phase + today’s quest\n/lang: switch English/Russian\n/unlink: disconnect',
    herConnected: (next) => `✅ Connected & synced!\nNext period expected <b>${next}</b>.\n\nNow send the invite to your partner from the app (step 2). Bot messages may take ~10–20 min to arrive.`,
    herSynced: (next) => `🔄 Synced. Next period expected <b>${next}</b>. His alerts are updated.`,
    partnerJoined: (name) => `💞 You’re connected with <b>${esc(name)}</b>!\n\nYou’ll get 4 alerts per cycle (BUY FLOWERS, comfort mode, date time, romance window) plus her wishes. Send /status anytime.`,
    herPartnerJoined: (name) => `💞 <b>${esc(name)}</b> accepted your invite. He’ll get alerts from now on.`,
    waitingForHer: 'Invite accepted ✅ Alerts start as soon as she syncs her cycle in the app.',
    inviteTaken: 'This invite was already used by someone else. Ask her to reset pairing in the app and send a new one.',
    notHer: 'This command only works from her account. Open the Petal app and use the Partner tab.',
    codeTaken: 'This pairing code belongs to another account. In the app: Settings → Reset pairing.',
    noPartner: 'Your partner hasn’t joined yet. Send him the invite from the app (Partner tab → step 2).',
    wishSent: (w) => `💌 Sent to him: ${esc(w)}`,
    unlinked: 'Disconnected. Your data was removed from the bot.',
    unlinkedOther: (name) => `ℹ️ ${esc(name)} disconnected Petal.`,
    pairingReset: (name) => `ℹ️ ${esc(name)} reset pairing in Petal. Ask her for a new invite link to keep getting alerts.`,
    notLinked: 'You’re not connected yet.',
    langSet: 'Language: English 🇬🇧',
    status: (ph, line, quest) => `${ph}\n${line}\n\n<b>Quest:</b>\n${quest}`,
    periodIn: (n) => `Period in ${n} day${n === 1 ? '' : 's'}`,
    periodDay: (n) => `Period day ${n}`,
    late: (n) => `Period late by ${n} day${n === 1 ? '' : 's'}`,
    sheFeels: 'She logged',
    noData: 'No cycle data yet: she needs to sync from the app.',
  },
  ru: {
    help: 'Я бот-помощник Petal 🌸\n\n<b>Она</b> подключается в приложении Petal (вкладка «Партнёр» → «Подключить меня»).\n<b>Он</b> присоединяется по ссылке-приглашению.\n\nКоманды:\n/status: текущая фаза + квест\n/lang: сменить язык\n/unlink: отключиться',
    herConnected: (next) => `✅ Подключено и синхронизировано!\nСледующие месячные ожидаются <b>${next}</b>.\n\nТеперь отправь приглашение партнёру из приложения (шаг 2). Сообщения бота приходят в течение ~10–20 мин.`,
    herSynced: (next) => `🔄 Синхронизировано. Следующие месячные: <b>${next}</b>. Его напоминания обновлены.`,
    partnerJoined: (name) => `💞 Вы подключены к <b>${esc(name)}</b>!\n\nТы будешь получать 4 напоминания за цикл (КУПИ ЦВЕТЫ, режим заботы, свидание, романтика) и её желания. Команда /status — в любой момент.`,
    herPartnerJoined: (name) => `💞 <b>${esc(name)}</b> принял приглашение. Теперь он будет получать напоминания.`,
    waitingForHer: 'Приглашение принято ✅ Напоминания начнутся, как только она синхронизирует цикл в приложении.',
    inviteTaken: 'Это приглашение уже использовал кто-то другой. Попроси её сбросить пару в приложении и отправить новое.',
    notHer: 'Эта команда работает только с её аккаунта. Открой Petal → вкладка «Партнёр».',
    codeTaken: 'Этот код пары принадлежит другому аккаунту. В приложении: Настройки → Сбросить пару.',
    noPartner: 'Партнёр ещё не подключился. Отправь ему приглашение из приложения (вкладка «Партнёр» → шаг 2).',
    wishSent: (w) => `💌 Отправлено ему: ${esc(w)}`,
    unlinked: 'Отключено. Данные удалены из бота.',
    unlinkedOther: (name) => `ℹ️ ${esc(name)} отключил(а) Petal.`,
    pairingReset: (name) => `ℹ️ ${esc(name)} сбросила пару в Petal. Попроси новую ссылку-приглашение, чтобы получать напоминания.`,
    notLinked: 'Ты ещё не подключён(а).',
    langSet: 'Язык: русский 🇷🇺',
    status: (ph, line, quest) => `${ph}\n${line}\n\n<b>Квест:</b>\n${quest}`,
    periodIn: (n) => `Месячные через ${n} ${ruDays(n)}`,
    periodDay: (n) => `Месячные, день ${n}`,
    late: (n) => `Задержка ${n} ${ruDays(n)}`,
    sheFeels: 'Она отметила',
    noData: 'Пока нет данных о цикле: ей нужно синхронизировать приложение.',
  },
};

function ruDays(n) {
  const a = n % 100; const b = n % 10;
  if (a > 10 && a < 20) return 'дней';
  if (b === 1) return 'день';
  if (b > 1 && b < 5) return 'дня';
  return 'дней';
}

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};
const fmt = (iso, lang) => {
  const m = Number(iso.slice(5, 7)) - 1; const d = Number(iso.slice(8));
  return lang === 'ru' ? `${d} ${MONTHS.ru[m]}` : `${MONTHS.en[m]} ${d}`;
};
const L = (o, lang) => (o ? o[lang] ?? o.en : '');
const langOf = (from) => ((from?.language_code || '').startsWith('ru') ? 'ru' : 'en');

// ───────────────────────────── helpers ─────────────────────────────

function coupleToday(c) {
  return isoAtOffset(c.cycle?.tzOffset ?? 0, NOW);
}

function coupleCycles(c, today) {
  return forecastFromSync(c.cycle, today, 4);
}

function symptomLines(c, lang, today) {
  const cy = c.cycle;
  if (!cy?.shareSymptoms || !cy.symptoms?.length || !cy.symptomDate) return '';
  if (diffDays(today, cy.symptomDate) > 1 || diffDays(today, cy.symptomDate) < 0) return '';
  const tx = T[lang];
  const names = cy.symptoms.map((id) => `${KB.symptoms[id]?.emoji || ''} ${L(KB.symptoms[id]?.label, lang)}`).join(', ');
  const tips = cy.symptoms.filter((id) => KB.symptoms[id]?.partnerTips?.length).slice(0, 3)
    .map((id) => `→ ${L(KB.symptoms[id].partnerTips[0], lang)}`).join('\n');
  return `\n\n<b>${tx.sheFeels}:</b> ${esc(names)}${tips ? `\n${esc(tips)}` : ''}`;
}

function statusText(c, lang) {
  const tx = T[lang];
  if (!c.cycle) return tx.noData;
  const today = coupleToday(c);
  const cycles = coupleCycles(c, today);
  const info = dayInfo(today, cycles);
  if (!info) return tx.noData;
  const lateBy = diffDays(today, c.cycle.nextStart);
  const isLate = lateBy > 0 && lateBy <= 10; // expected period passed and no new sync yet
  const ph = KB.phases[isLate ? 'luteal' : info.phase];
  let line;
  if (isLate) line = tx.late(lateBy);
  else if (info.isPeriod) line = tx.periodDay(info.cycleDay);
  else line = tx.periodIn(diffDays(info.cycle.next, today));
  const quest = ph.quest.actions.map((a) => `• ${esc(L(a, lang))}`).join('\n');
  return tx.status(`${ph.emoji} <b>${esc(L(ph.name, lang))}</b>`, line, quest) + symptomLines(c, lang, today);
}

function alertText(type, c, lang, predicted) {
  const a = KB.alerts[type];
  const title = predicted && a.titlePredicted ? L(a.titlePredicted, lang) : L(a.title, lang);
  const body = L(a.body, lang);
  const extra = (type === 'herWarning3' || type === 'lateNudge') ? '' : symptomLines(c, lang, coupleToday(c));
  return `<b>${esc(title)}</b>\n\n${esc(body)}${extra}`;
}

function userLang(state, chatId, fallback = 'en') {
  return state.users[chatId]?.lang || fallback;
}

// ───────────────────────────── command handlers ─────────────────────────────

/** She reset her pairing code → forget her previous couple (and tell the old partner). */
async function dropOldCouples(state, chatId, keepCode) {
  for (const [code, c] of Object.entries(state.couples)) {
    if (code === keepCode || c.her !== chatId) continue;
    if (c.partner) {
      await send(c.partner, T[userLang(state, c.partner)].pairingReset(c.herName || '❤️'));
      delete state.users[c.partner];
    }
    delete state.couples[code];
  }
}

async function handleStart(state, msg, payload) {
  const chatId = msg.chat.id;
  const from = msg.from || {};
  const lang = userLang(state, chatId, langOf(from));
  const tx = T[lang];

  // ── her: connect + sync ──
  if (payload.startsWith('s_')) {
    const d = decodeSync(payload);
    if (!d) return send(chatId, tx.help);
    const c = state.couples[d.code] || (state.couples[d.code] = { her: null, partner: null, herName: '', partnerName: '' });
    if (c.her && c.her !== chatId) return send(chatId, T[d.lang].codeTaken);
    await dropOldCouples(state, chatId, d.code);
    const first = !c.her || !c.cycle;
    c.her = chatId;
    c.herName = from.first_name || c.herName || 'Her';
    c.cycle = { ...d, syncedAt: NOW };
    delete c.cycle.code;
    state.users[chatId] = { role: 'her', code: d.code, lang: d.lang };
    const htx = T[d.lang];
    await send(chatId, first ? htx.herConnected(fmt(d.nextStart, d.lang)) : htx.herSynced(fmt(d.nextStart, d.lang)), appButton(d.lang));
    if (first && c.partner) {
      await send(c.partner, T[userLang(state, c.partner)].partnerJoined(c.herName));
      await send(chatId, htx.herPartnerJoined(c.partnerName));
    }
    return true;
  }

  // ── him: accept invite ──
  if (payload.startsWith('p_')) {
    const code = payload.slice(2);
    if (!/^[a-z0-9]{8}$/.test(code)) return send(chatId, tx.help);
    const c = state.couples[code] || (state.couples[code] = { her: null, partner: null, herName: '', partnerName: '' });
    if (c.partner && c.partner !== chatId) return send(chatId, tx.inviteTaken);
    if (c.her === chatId) return send(chatId, tx.help);
    // a partner can only follow one couple: leave any previous one
    for (const [k, other] of Object.entries(state.couples)) if (k !== code && other.partner === chatId) other.partner = null;
    c.partner = chatId;
    c.partnerName = from.first_name || 'Him';
    state.users[chatId] = { role: 'partner', code, lang };
    if (c.her) {
      await send(chatId, tx.partnerJoined(c.herName || '❤️'));
      await send(c.her, T[userLang(state, c.her)].herPartnerJoined(c.partnerName));
      if (c.cycle) await send(chatId, statusText(c, lang));
    } else {
      await send(chatId, tx.waitingForHer);
    }
    return true;
  }

  // ── her: wish ──
  if (payload.startsWith('w_') || payload.startsWith('c_')) {
    const u = state.users[chatId];
    if (!u || u.role !== 'her') return send(chatId, tx.notHer);
    const c = state.couples[u.code];
    if (!c?.partner) return send(chatId, tx.noPartner);
    let text;
    if (payload.startsWith('w_')) {
      const w = KB.wants.find((x) => x.id === payload.slice(2));
      if (!w) return send(chatId, tx.help);
      text = { him: `${w.emoji} ${L(w.text, userLang(state, c.partner))}`, her: `${w.emoji} ${L(w.text, lang)}` };
    } else {
      let custom = '';
      try { custom = decodeCustomWant(payload).slice(0, 80); } catch { /* bad payload */ }
      if (!custom) return send(chatId, tx.help);
      text = { him: `💌 ${custom}`, her: `💌 ${custom}` };
    }
    const pl = userLang(state, c.partner);
    const title = L(KB.alerts.want.title, pl).replace('{name}', (c.herName || '').toUpperCase());
    const ok = await send(c.partner, `<b>${esc(title)}</b>\n\n${esc(text.him)}`);
    if (ok) await send(chatId, tx.wishSent(text.her));
    return true;
  }

  return send(chatId, tx.help, appButton(lang));
}

async function handleMessage(state, msg) {
  const text = (msg.text || '').trim();
  const chatId = msg.chat.id;
  if (msg.chat.type !== 'private') return false;
  const lang = userLang(state, chatId, langOf(msg.from));
  const [cmd, ...rest] = text.split(/\s+/);
  const command = cmd.split('@')[0].toLowerCase();

  if (command === '/start') return handleStart(state, msg, rest.join(' '));

  if (command === '/status') {
    const u = state.users[chatId];
    if (!u) return send(chatId, T[lang].notLinked);
    return send(chatId, statusText(state.couples[u.code] || {}, lang));
  }

  if (command === '/lang') {
    const next = lang === 'ru' ? 'en' : 'ru';
    state.users[chatId] = { ...(state.users[chatId] || {}), lang: next };
    return send(chatId, T[next].langSet);
  }

  if (command === '/unlink' || command === '/stop') {
    const u = state.users[chatId];
    if (!u) return send(chatId, T[lang].notLinked);
    const c = state.couples[u.code];
    if (c) {
      const other = u.role === 'her' ? c.partner : c.her;
      const myName = u.role === 'her' ? c.herName : c.partnerName;
      if (u.role === 'her') {
        delete state.couples[u.code];
        if (c.partner) delete state.users[c.partner];
      } else {
        c.partner = null; c.partnerName = '';
      }
      if (other) await send(other, T[userLang(state, other, lang)].unlinkedOther(myName || '❤️'));
    }
    delete state.users[chatId];
    return send(chatId, T[lang].unlinked);
  }

  return send(chatId, T[lang].help, appButton(lang));
}

// ───────────────────────────── scheduled alerts ─────────────────────────────

async function runSchedule(state) {
  let changed = false;
  for (const [code, c] of Object.entries(state.couples)) {
    if (!c.cycle || !c.her) continue;
    const offset = c.cycle.tzOffset ?? 0;
    const today = isoAtOffset(offset, NOW);
    const localHour = new Date(NOW + offset * 60000).getUTCHours();
    if (localHour < (c.cycle.alertHour ?? 10)) continue;

    const cycles = coupleCycles(c, today);
    // lateNudge only while no newer sync arrived
    const alerts = alertsForDate(today, cycles, { syncedNextStart: c.cycle.nextStart });
    for (const al of alerts) {
      const to = al.to === 'her' ? c.her : c.partner;
      if (!to) continue;
      const id = `${code}:${al.type}:${today}`;
      if (state.sent[id]) continue;
      const ok = await send(to, alertText(al.type, c, userLang(state, to, c.cycle.lang), al.predicted), al.to === 'her' ? appButton(c.cycle.lang) : {});
      if (ok) { state.sent[id] = NOW; changed = true; }
    }
  }
  // forget old dedupe keys
  const cutoff = NOW - 60 * 86400000;
  for (const [k, ts] of Object.entries(state.sent)) if (ts < cutoff) { delete state.sent[k]; changed = true; }
  return changed;
}

// ───────────────────────────── main ─────────────────────────────

async function main() {
  const state = loadState();
  let changed = false;

  const updates = await tg('getUpdates', { offset: state.offset, timeout: 0, allowed_updates: ['message'] });
  for (const u of updates) {
    state.offset = u.update_id + 1;
    changed = true;
    if (u.message?.text) {
      try { await handleMessage(state, u.message); } catch (e) { console.warn(`update ${u.update_id}: ${e.message}`); }
    }
  }
  if (updates.length) {
    // confirm the batch so Telegram drops it even if nothing else changes
    await tg('getUpdates', { offset: state.offset, timeout: 0, limit: 1 }).catch(() => {});
  }

  if (await runSchedule(state)) changed = true;

  if (NOW - (state.heartbeat || 0) > HEARTBEAT_DAYS * 86400000) {
    state.heartbeat = NOW;
    changed = true;
  }

  if (changed) saveState(state);
  console.log(`processed ${updates.length} update(s); couples: ${Object.keys(state.couples).length}; state ${changed ? 'saved' : 'unchanged'}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
