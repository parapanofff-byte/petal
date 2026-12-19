import assert from 'node:assert/strict';
import * as E from '../src/lib/cycleEngine.js';
import * as C from '../src/lib/syncCodec.js';

// history: 28/27/29/28/30 cycles
const starts = ['2026-07-01','2026-07-29','2026-08-25','2026-09-23','2026-10-21','2026-11-20'];
const state = { periods: starts.map(s=>({start:s})), logs:{}, settings:{} };
let a = E.analyze(state, '2026-12-05');
console.log('stats', a.stats);
assert.equal(a.stats.avgCycle, 28);
assert.equal(a.stats.regularity, 'regular');
assert.equal(a.nextStart, '2026-12-18');
assert.equal(a.ovulation, '2026-12-04');
console.log('status', a.status, a.todayInfo.phase);

// period day
a = E.analyze(state, '2026-11-22'); assert.equal(a.status.kind,'period'); assert.equal(a.status.day,3);
// late
a = E.analyze(state, '2026-12-21'); assert.equal(a.status.kind,'late'); assert.equal(a.status.days,3);
const inf = E.infoFor(a,'2026-12-25'); console.log('late future info', inf.phase, inf.periodPredicted);

// ladder: libido+energy on 12-08 (4 days after calendar ov) → later period
const logs = { '2026-12-08':{symptoms:['highLibido','highEnergy']} };
a = E.analyze({...state, logs}, '2026-12-10');
console.log('ladder ov', a.ovulation, a.nextStart, a.shift, a.adjustments);
assert.equal(a.ovulation,'2026-12-08'); assert.ok(a.nextStart > '2026-12-18');

// pms early → earlier period
const logs2 = { '2026-12-08':{symptoms:['soreBreasts','bloating','cravingSweets']} };
a = E.analyze({...state, logs:logs2}, '2026-12-09');
console.log('pms', a.pmsOnset, a.nextStart, a.shift, a.todayInfo.phase, a.todayInfo.isPms);
assert.ok(a.nextStart < '2026-12-18');

// irregular
const irr = { periods: ['2026-01-01','2026-01-25','2026-03-05','2026-03-30','2026-05-10'].map(s=>({start:s})), settings:{} };
console.log('irr', E.computeStats(irr.periods, {}, '2026-06-01'));

// alerts
const cyc = E.forecastFromSync({lastStart:'2026-11-20', nextStart:'2026-12-18', avgCycle:28, avgPeriod:5}, '2026-12-01');
const found = [];
for (let d='2026-11-20'; d<'2027-01-20'; d=E.addDays(d,1)) { const al=E.alertsForDate(d,cyc,{syncedNextStart:'2026-12-18'}); if(al.length) found.push(d+' '+al.map(x=>x.type).join(',')); }
console.log(found.join('\n'));

// codec
const p = C.encodeSync({code:C.makePairCode(), lastStart:'2026-11-20', nextStart:'2026-12-18', avgCycle:28, avgPeriod:5, luteal:14, shareSymptoms:true, lang:'ru', tzOffset:180, alertHour:10, symptomDate:'2026-12-19', symptoms:['cramps','headache','irritable']});
console.log(p, p.length);
console.log(C.decodeSync(p));
const cw = C.customWantPayload('Хочу пиццу 🍕'); console.log(cw, cw.length, C.decodeCustomWant(cw));
console.log('ALL OK');
