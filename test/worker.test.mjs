/**
 * Tests the Cloudflare Worker with an in-memory KV and a fake Telegram API.
 * Run: node test/worker.test.mjs
 */
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import worker, { runSchedule, validateInitData } from '../worker/src/index.js';
import { addDays } from '../src/lib/cycleEngine.js';

const BOT_TOKEN = '123:TEST';
const HER = { id: 111, first_name: 'Anna', language_code: 'en' };
const HIM = { id: 222, first_name: 'Max', language_code: 'ru' };
const STRANGER = { id: 333, first_name: 'Eve', language_code: 'en' };

// ── in-memory KV ──
const store = new Map();
const KV = {
  get: async (k) => store.get(k) ?? null,
  put: async (k, v) => { store.set(k, v); },
  delete: async (k) => { store.delete(k); },
  list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }),
};
const env = { PETAL: KV, BOT_TOKEN, WEBHOOK_SECRET: 'whsec', MINI_APP_URL: 'https://x.github.io/petal/' };

// ── fake Telegram ──
const sent = [];
globalThis.fetch = async (url, init) => {
  const method = String(url).split('/').pop();
  const body = init?.body ? JSON.parse(init.body) : {};
  if (method === 'sendMessage') sent.push({ to: body.chat_id, text: body.text.replace(/<[^>]+>/g, ''), button: body.reply_markup?.inline_keyboard?.[0]?.[0]?.text });
  const result = method === 'getMe' ? { username: 'petal_test_bot' } : true;
  return new Response(JSON.stringify({ ok: true, result }), { headers: { 'content-type': 'application/json' } });
};
const to = (u) => sent.filter((m) => m.to === u.id);
const clear = () => { sent.length = 0; };

// ── helpers ──
function initData(user, authDate = Math.floor(Date.now() / 1000)) {
  const params = new URLSearchParams({ auth_date: String(authDate), query_id: 'Q', user: JSON.stringify(user) });
  const check = [...params.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  params.set('hash', createHmac('sha256', secret).update(check).digest('hex'));
  return params.toString();
}
async function call(user, action, body = {}, data = initData(user)) {
  const res = await worker.fetch(new Request(`https://w.dev/api/${action}`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-init-data': data }, body: JSON.stringify(body),
  }), env);
  return { status: res.status, ...(await res.json()) };
}
async function chat(user, text) {
  const res = await worker.fetch(new Request('https://w.dev/webhook', {
    method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'whsec' },
    body: JSON.stringify({ update_id: 1, message: { chat: { id: user.id, type: 'private' }, from: user, text } }),
  }), env);
  assert.equal(res.status, 200);
}
const code = 'abcd2345';
const cycle = { lastStart: '2026-11-20', nextStart: '2026-12-18', avgCycle: 28, avgPeriod: 5, luteal: 14 };
const syncBody = (extra = {}) => ({ code, name: 'Anna', lang: 'en', tz: 180, alertHour: 10, shareSymptoms: false, cycle, symptoms: null, ...extra });

// 1) auth
assert.ok(await validateInitData(initData(HER), BOT_TOKEN));
assert.equal(await validateInitData(initData(HER).replace('Anna', 'Anne'), BOT_TOKEN), null, 'tampered data rejected');
assert.equal((await call(HER, 'me', {}, 'garbage')).status, 401);
assert.equal((await call(HER, 'me', {}, initData(HER, 1000))).status, 401, 'expired initData rejected');
const badHook = await worker.fetch(new Request('https://w.dev/webhook', { method: 'POST', body: '{}' }), env);
assert.equal(badHook.status, 403, 'webhook needs secret');

// 2) setup
const setupRes = await (await worker.fetch(new Request('https://w.dev/setup?key=whsec'), env)).text();
assert.match(setupRes, /set up/);
assert.equal((await worker.fetch(new Request('https://w.dev/setup?key=nope'), env)).status, 403);

// 3) new user: no role
assert.equal((await call(HIM, 'me')).role, null);

// 4) she syncs (first time) → welcome
clear();
let r = await call(HER, 'sync', syncBody());
assert.equal(r.ok, true); assert.equal(r.role, 'her'); assert.equal(r.partner, null);
assert.match(to(HER)[0].text, /connected/);

// 5) he taps the invite → instant join, both notified, his message has the app button
clear();
await chat(HIM, `/start p_${code}`);
assert.match(to(HIM)[0].text, /Вы подключены к Anna/);
assert.equal(to(HIM)[0].button, '💙 Открыть шпаргалку');
assert.match(to(HER)[0].text, /Max accepted/);
r = await call(HIM, 'me');
assert.equal(r.role, 'partner'); assert.equal(r.her.name, 'Anna'); assert.equal(r.cycle.nextStart, '2026-12-18');
assert.equal(r.symptoms, null, 'symptoms hidden while sharing is off');
assert.equal((await call(HER, 'me')).partner.name, 'Max');

// 6) stranger can't take the invite, can't take her code, can't send wishes
clear();
await chat(STRANGER, `/start p_${code}`);
assert.match(to(STRANGER)[0].text, /already used/);
assert.equal((await call(STRANGER, 'sync', syncBody())).error, 'code_taken');
assert.equal((await call(STRANGER, 'wish', { id: 'choco' })).error, 'not_her');
assert.equal(to(HIM).length, 0);

// 7) wishes arrive instantly, in HIS language
clear();
r = await call(HER, 'wish', { id: 'choco' });
assert.equal(r.ok, true);
assert.match(to(HIM)[0].text, /СРОЧНО ОТ ANNA!/); assert.match(to(HIM)[0].text, /Хочу шоколадку/);
r = await call(HER, 'wish', { text: 'Sushi tonight 🍣' });
assert.match(to(HIM)[1].text, /Sushi tonight/);
const wishes = (await call(HIM, 'me')).wishes;
assert.equal(wishes.length, 2); assert.equal(wishes[0].text, 'Sushi tonight 🍣'); assert.equal(wishes[1].text.ru, 'Хочу шоколадку');

// 8) status card + symptom sharing
clear();
await call(HER, 'sync', syncBody({ shareSymptoms: true, symptoms: { date: '2026-12-19', list: ['cramps', 'nonsense'] } }));
r = await call(HIM, 'me');
assert.deepEqual(r.symptoms.list, ['cramps'], 'unknown symptom ids dropped');
await call(HER, 'status');
assert.match(to(HIM)[0].text, /делится статусом/);

// 9) /status + /lang from chat
clear();
await chat(HIM, '/lang');
assert.match(to(HIM)[0].text, /English/);
await chat(HIM, '/status');
assert.match(to(HIM)[1].text, /Quest/);

// 10) partner can't sync as her; she can't join as partner
assert.equal((await call(HIM, 'sync', syncBody({ code: 'zzzz2345' }))).error, 'is_partner');
assert.equal((await call(HER, 'join', { code })).error, 'self');

// 11) scheduled alerts across a cycle, Moscow time, once per day, 4 for him
await call(HER, 'sync', syncBody());
const log = [];
for (let d = '2026-12-01'; d <= '2027-01-13'; d = addDays(d, 1)) {
  clear();
  await runSchedule(env, Date.parse(`${d}T05:00:00Z`)); // 08:00 Moscow: before alert hour
  assert.equal(sent.length, 0, `nothing before 10:00 on ${d}`);
  await runSchedule(env, Date.parse(`${d}T08:00:00Z`)); // 11:00 Moscow
  for (const m of sent) log.push(`${d} ${m.to === HIM.id ? 'HIM' : 'HER'} ${m.text.split('\n')[0]}`);
  clear();
  await runSchedule(env, Date.parse(`${d}T09:00:00Z`));
  assert.equal(sent.length, 0, `no duplicates on ${d}`);
}
console.log(log.join('\n'));
const him = log.filter((l) => l.includes(' HIM ') && l >= '2026-12-14' && l < '2027-01-12');
assert.equal(him.length, 4, 'exactly 4 alerts for him per cycle');
assert.ok(log.some((l) => l.startsWith('2026-12-15 HIM') && /BUY FLOWERS/.test(l)));
assert.ok(log.some((l) => l.startsWith('2026-12-15 HER') && /3 days/.test(l)));

// 12) she resets pairing → old partner told, new invite works
clear();
const code2 = 'zzzz2345';
await call(HER, 'sync', syncBody({ code: code2 }));
assert.ok(to(HIM).some((m) => /reset pairing/.test(m.text)));
assert.equal((await call(HIM, 'me')).role, null);
await chat(HIM, `/start p_${code2}`);
assert.equal((await call(HIM, 'me')).role, 'partner');

// 13) he unlinks → she's told; she can still use the app
clear();
r = await call(HIM, 'unlink');
assert.ok(to(HER).some((m) => /disconnected/.test(m.text)));
assert.equal((await call(HER, 'me')).partner, null);
assert.equal((await call(HER, 'wish', { id: 'hugs' })).error, 'no_partner');

// 14) partner joins BEFORE she ever opened the app
store.clear(); clear();
await chat(HIM, '/start p_newcode9');
assert.match(to(HIM)[0].text, /как только она откроет/);
await call(HER, 'sync', syncBody({ code: 'newcode9' }));
assert.ok(to(HIM).some((m) => /подключены к Anna/.test(m.text)));
assert.ok(to(HER).some((m) => /Max accepted/.test(m.text)));

console.log('\nWORKER TESTS OK');
