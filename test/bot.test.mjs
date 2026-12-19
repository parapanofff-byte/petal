/**
 * End-to-end test of bot/bot.mjs against a fake Telegram API.
 * Simulates: partner taps invite first, she syncs, she sends wishes,
 * scheduled alerts across a whole cycle, dedupe, /status, /unlink.
 * Run: node test/bot.test.mjs
 */
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileP = promisify(execFile);
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { encodeSync, customWantPayload } from '../src/lib/syncCodec.js';
import { addDays } from '../src/lib/cycleEngine.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HER = 111; const HIM = 222; const STRANGER = 333;
let queue = [];
let updateId = 1;
const sent = [];

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    const method = req.url.split('/').pop();
    const p = body ? JSON.parse(body) : {};
    let result = true;
    if (method === 'getUpdates') {
      queue = queue.filter((u) => u.update_id >= (p.offset || 0));
      result = queue.slice(0, p.limit || 100);
    } else if (method === 'sendMessage') {
      sent.push({ to: p.chat_id, text: p.text });
      result = { message_id: sent.length };
    }
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ ok: true, result }));
  });
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const dir = mkdtempSync(join(tmpdir(), 'petal-bot-'));
const stateFile = join(dir, 'state.enc');

function msg(chat, text, first = 'X', lang = 'en') {
  queue.push({ update_id: updateId++, message: { message_id: updateId, chat: { id: chat, type: 'private' }, from: { id: chat, first_name: first, language_code: lang }, text } });
}

async function run(nowIso) {
  sent.length = 0;
  const env = { ...process.env, BOT_TOKEN: 'T', STATE_KEY: 'test-key', STATE_FILE: stateFile, TELEGRAM_API: `http://127.0.0.1:${port}`, NOW: nowIso };
  for (const k of ['HTTPS_PROXY', 'HTTP_PROXY', 'https_proxy', 'http_proxy']) delete env[k];
  const { stdout } = await execFileP('node', [join(ROOT, 'bot/bot.mjs')], { env, encoding: 'utf8' });
  return stdout.trim();
}
const to = (id) => sent.filter((m) => m.to === id).map((m) => m.text);
const strip = (s) => s.replace(/<[^>]+>/g, '');

const code = 'abcd2345';
const sync = (lastStart, nextStart, extra = {}) => encodeSync({
  code, lastStart, nextStart, avgCycle: 28, avgPeriod: 5, luteal: 14, shareSymptoms: false,
  lang: 'en', tzOffset: 180, alertHour: 10, symptomDate: null, symptoms: [], ...extra,
});

// 1) He taps the invite before she connects
msg(HIM, `/start p_${code}`, 'Max', 'ru');
console.log(await run('2026-12-01T06:00:00Z'));
assert.match(strip(to(HIM)[0]), /Приглашение принято/);

// 2) She connects + syncs (Moscow, 09:00 local → before alert hour)
msg(HER, `/start ${sync('2026-11-20', '2026-12-18')}`, 'Anna');
await run('2026-12-01T06:00:00Z');
assert.match(strip(to(HER)[0]), /Connected & synced/);
assert.ok(to(HIM).some((t) => /подключены к/.test(strip(t))), 'partner notified');
assert.ok(to(HER).some((t) => /accepted your invite/.test(strip(t))), 'her notified he joined');
assert.ok(existsSync(stateFile));

// 3) A stranger can't hijack the code or send wishes
msg(STRANGER, `/start ${sync('2026-11-20', '2026-12-18')}`);
msg(STRANGER, '/start w_flowers');
msg(STRANGER, `/start p_${code}`);
await run('2026-12-01T06:05:00Z');
assert.equal(to(HIM).length, 0, 'stranger must not reach him');
assert.equal(to(STRANGER).length, 3);

// 4) Wishes: predefined + custom
msg(HER, '/start w_flowers');
msg(HER, `/start ${customWantPayload('Суши вечером 🍣')}`);
await run('2026-12-01T07:00:00Z');
const himW = to(HIM).map(strip);
assert.ok(himW.some((t) => /СРОЧНО ОТ ANNA/.test(t) && /Хочу цветы/.test(t)), 'predefined wish in his language');
assert.ok(himW.some((t) => /Суши вечером/.test(t)), 'custom wish');
assert.equal(to(HER).length, 2);

// 5) Walk the whole cycle at 11:00 Moscow (08:00Z) and collect alerts
const log = [];
for (let d = '2026-12-01'; d <= '2027-01-20'; d = addDays(d, 1)) {
  await run(`${d}T08:00:00Z`);
  for (const m of sent) log.push(`${d} → ${m.to === HIM ? 'HIM' : 'HER'}: ${strip(m.text).split('\n')[0]}`);
  // second run the same day must not resend
  await run(`${d}T08:10:00Z`);
  assert.equal(sent.length, 0, `duplicate alerts on ${d}`);
}
console.log(log.join('\n'));
assert.ok(log.some((l) => l.startsWith('2026-12-15 → HIM') && /КУПИ ЦВЕТЫ/.test(l)), 'pms3 for him (ru)');
assert.ok(log.some((l) => l.startsWith('2026-12-15 → HER') && /3 days/.test(l)), 'her 3-day warning');
assert.ok(log.some((l) => l.startsWith('2026-12-18 → HIM')), 'period day 1');
assert.ok(log.some((l) => l.startsWith('2026-12-20 → HER') && /Did your period start/.test(l)), 'late nudge');
assert.ok(log.some((l) => l.startsWith('2026-12-23 → HIM')), 'follicular');
assert.ok(log.some((l) => l.startsWith('2026-12-31 → HIM')), 'ovulation');
const himPerCycle = log.filter((l) => l >= '2026-12-16' && l < '2027-01-13' && l.includes('→ HIM')).length;
assert.equal(himPerCycle, 4, 'exactly 4 alerts for him per cycle');

// 6) Late period: she logs the real start on 01-21 (predicted 01-15). Nothing before alert hour.
msg(HER, `/start ${sync('2027-01-21', '2027-02-18')}`);
await run('2027-01-21T05:00:00Z'); // 08:00 Moscow
assert.ok(to(HIM).length === 0, 'no alert before 10:00 local');
await run('2027-01-21T07:30:00Z'); // 10:30 Moscow
assert.ok(to(HIM).some((t) => /CODE RED|КОД КРАСНЫЙ/.test(strip(t))), 'confirmed period day 1 alert');

// 7) Symptom sharing shows up in /status
msg(HER, `/start ${sync('2027-01-21', '2027-02-18', { shareSymptoms: true, symptomDate: '2027-01-22', symptoms: ['cramps', 'headache'] })}`);
msg(HIM, '/status');
await run('2027-01-22T09:00:00Z');
const st = strip(to(HIM).at(-1));
console.log('\n/status →\n' + st);
assert.match(st, /Месячные, день 2/);
assert.match(st, /Спазмы/);

// 8) She resets pairing → old partner told, new code works
const code2 = 'zzzz2345';
msg(HER, `/start ${encodeSync({ code: code2, lastStart: '2027-01-21', nextStart: '2027-02-18', avgCycle: 28, avgPeriod: 5, luteal: 14, shareSymptoms: false, lang: 'en', tzOffset: 180, alertHour: 10, symptomDate: null, symptoms: [] })}`);
await run('2027-01-23T09:00:00Z');
assert.ok(to(HIM).some((t) => /сбросила пару/.test(strip(t))));
msg(HIM, `/start p_${code2}`);
await run('2027-01-23T09:10:00Z');
assert.ok(to(HER).some((t) => /accepted your invite/.test(strip(t))));

// 9) Unlink
msg(HIM, '/unlink');
await run('2027-01-24T09:00:00Z');
assert.ok(to(HER).some((t) => /disconnected/.test(strip(t))));

server.close();
console.log('\nBOT TESTS OK');
