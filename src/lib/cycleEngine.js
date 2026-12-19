/**
 * cycleEngine.js — deterministic, rule-based cycle maths.
 *
 * Pure functions only: no React, no DOM, no network. The same file is imported by
 * the Mini App (via Vite) and by the partner bot (plain Node 20+), so keep it
 * dependency-free.
 *
 * All dates are ISO strings "YYYY-MM-DD" interpreted as calendar days (UTC
 * midnight internally) so daylight-saving changes can never shift a day.
 */

// ───────────────────────────── constants ─────────────────────────────

export const DAY_MS = 86400000;

export const DEFAULTS = Object.freeze({
  cycleLength: 28,
  periodLength: 5,
  lutealLength: 14,
});

/** Cycles outside this range are treated as data-entry gaps, not real cycles. */
export const VALID_CYCLE = Object.freeze({ min: 15, max: 60 });
/** Medical "typical" range, used only for gentle health hints. */
export const TYPICAL_CYCLE = Object.freeze({ min: 21, max: 35 });
/** Regular if the standard deviation of cycle lengths is ≤ this many days. */
export const REGULARITY_SD = 3;
/** How many recent cycles feed the rolling averages. */
export const ROLLING_WINDOW = 6;

/** Symptom IDs. ORDER MATTERS: it defines the bitmask used by the sync link. */
export const SYMPTOM_IDS = Object.freeze([
  'cramps', 'soreBreasts', 'headache', 'bloating', 'fatigue', 'acne',
  'cravingSweets', 'highEnergy', 'lowEnergy',
  'highLibido', 'moodSwings', 'sensitive', 'irritable',
]);

export const PHASES = Object.freeze(['menstrual', 'follicular', 'ovulation', 'luteal']);

/**
 * "Hormonal ladder" rules. Each logged symptom adds points toward a signal;
 * a day whose score reaches the threshold counts as evidence.
 */
export const LADDER = Object.freeze({
  ovulation: {
    weights: { highLibido: 2, highEnergy: 1.5 },
    threshold: 3.5,          // i.e. High Libido + High Energy on the same day
    searchRadius: 6,         // days around the calendar-predicted ovulation
  },
  pms: {
    weights: { soreBreasts: 1, bloating: 1, cravingSweets: 1, moodSwings: 0.5, irritable: 0.5, sensitive: 0.5 },
    threshold: 2,            // e.g. Sore Breasts + Bloating, or + Craving Sweets
    minDaysAfterOvulation: 2,
    leadDays: 6,             // PMS symptoms typically start ~6 days before bleeding
  },
  maxShift: 5,               // symptoms may move the forecast by at most ±5 days
  weights: { calendar: 1, ovulation: 1.5, pms: 1 },
});

// ───────────────────────────── date helpers ─────────────────────────────

export function parseISO(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function toISO(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(iso, n) {
  return toISO(parseISO(iso) + n * DAY_MS);
}

/** a − b in whole days. */
export function diffDays(a, b) {
  return Math.round((parseISO(a) - parseISO(b)) / DAY_MS);
}

export function isValidISO(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return toISO(parseISO(iso)) === iso;
}

/** Local calendar date of a JS Date (device time zone). */
export function localISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Calendar date at a given UTC offset (minutes east of UTC). Used by the bot. */
export function isoAtOffset(offsetMinutes, now = Date.now()) {
  return toISO(now + offsetMinutes * 60000);
}

export const minISO = (a, b) => (a < b ? a : b);
export const maxISO = (a, b) => (a > b ? a : b);
export const inRange = (iso, from, to) => iso >= from && iso <= to;

// ───────────────────────────── statistics ─────────────────────────────

export function mean(xs) {
  return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN;
}

/** Sample standard deviation (n − 1). */
export function stdDev(xs) {
  if (xs.length < 2) return NaN;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

/**
 * Sorts periods, drops invalid ones, repairs ends and merges overlaps.
 * Each period: { start, end, endAuto? } — endAuto=true means the end was
 * filled in automatically and never confirmed.
 */
export function normalizePeriods(periods = [], fallbackLength = DEFAULTS.periodLength) {
  const clean = periods
    .filter((p) => p && isValidISO(p.start))
    .map((p) => {
      let end = isValidISO(p.end) ? p.end : addDays(p.start, fallbackLength - 1);
      if (end < p.start) end = p.start;
      if (diffDays(end, p.start) > 14) end = addDays(p.start, 14);
      return { start: p.start, end, endAuto: !isValidISO(p.end) || !!p.endAuto };
    })
    .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));

  const out = [];
  for (const p of clean) {
    const last = out[out.length - 1];
    if (last && p.start <= last.end) {
      // overlapping or duplicate entry → merge
      if (p.end > last.end) { last.end = p.end; last.endAuto = p.endAuto; }
    } else {
      out.push({ ...p });
    }
  }
  return out;
}

export function periodLength(p) {
  return diffDays(p.end, p.start) + 1;
}

/** Cycle lengths between consecutive starts (only plausible ones). */
export function cycleLengths(periods) {
  const out = [];
  for (let i = 0; i < periods.length - 1; i++) {
    const len = diffDays(periods[i + 1].start, periods[i].start);
    if (len >= VALID_CYCLE.min && len <= VALID_CYCLE.max) {
      out.push({ start: periods[i].start, length: len });
    }
  }
  return out;
}

/**
 * Health-summary numbers.
 * @returns {{avgCycle:number, prevCycle:number|null, cycleSd:number|null,
 *   regularity:'regular'|'irregular'|'unknown', avgPeriod:number,
 *   prevPeriod:number|null, cycleCount:number, lengths:number[], flags:string[]}}
 */
export function computeStats(rawPeriods, settings = {}, today = localISO()) {
  const fallbackCycle = settings.cycleLength || DEFAULTS.cycleLength;
  const fallbackPeriod = settings.periodLength || DEFAULTS.periodLength;
  const periods = normalizePeriods(rawPeriods, fallbackPeriod);

  const lengths = cycleLengths(periods).map((c) => c.length);
  const recent = lengths.slice(-ROLLING_WINDOW);
  const avgCycle = recent.length ? Math.round(mean(recent)) : fallbackCycle;
  const prevCycle = lengths.length ? lengths[lengths.length - 1] : null;

  const sdSample = lengths.slice(-12);
  const sd = sdSample.length >= 2 ? stdDev(sdSample) : null;
  const regularity = sd === null ? 'unknown' : sd <= REGULARITY_SD ? 'regular' : 'irregular';

  // Period durations: a period still in progress (end in the future) is excluded.
  const finished = periods.filter((p) => p.end < today || (!p.endAuto && p.end <= today));
  const confirmed = finished.filter((p) => !p.endAuto);
  const durSource = (confirmed.length ? confirmed : finished).slice(-ROLLING_WINDOW);
  const avgPeriod = durSource.length
    ? Math.max(1, Math.round(mean(durSource.map(periodLength))))
    : fallbackPeriod;
  const prevPeriod = finished.length ? periodLength(finished[finished.length - 1]) : null;

  const flags = [];
  if (lengths.length >= 2) {
    if (avgCycle < TYPICAL_CYCLE.min) flags.push('shortCycles');
    if (avgCycle > TYPICAL_CYCLE.max) flags.push('longCycles');
    if (sd !== null && sd > 7) flags.push('veryIrregular');
  }
  if (finished.some((p) => !p.endAuto && periodLength(p) > 7)) flags.push('longPeriod');

  return {
    avgCycle, prevCycle,
    cycleSd: sd === null ? null : Math.round(sd * 10) / 10,
    regularity, avgPeriod, prevPeriod,
    cycleCount: lengths.length, lengths, flags,
  };
}

// ───────────────────────────── hormonal ladder ─────────────────────────────

export function signalScore(symptoms = [], weights) {
  return symptoms.reduce((s, id) => s + (weights[id] || 0), 0);
}

/**
 * Looks at symptom logs of the *current* cycle and refines the forecast.
 * @param {object} p
 * @param {string} p.cycleStart   start of the current cycle
 * @param {string} p.calendarNext calendar-only next-period prediction
 * @param {number} p.luteal       luteal length in days
 * @param {Record<string,{symptoms:string[]}>} p.logs  daily logs keyed by ISO date
 * @param {string} p.today
 */
export function applyHormonalLadder({ cycleStart, calendarNext, luteal, logs = {}, today }) {
  const calendarOv = addDays(calendarNext, -luteal);
  const days = Object.keys(logs)
    .filter((d) => d > cycleStart && d <= today && logs[d]?.symptoms?.length)
    .sort();

  // 1) Ovulation anchor: High Libido + High Energy near the predicted ovulation.
  const ovRule = LADDER.ovulation;
  const ovDays = days.filter((d) =>
    Math.abs(diffDays(d, calendarOv)) <= ovRule.searchRadius &&
    signalScore(logs[d].symptoms, ovRule.weights) >= ovRule.threshold);
  const ovAnchor = ovDays.length ? ovDays[Math.floor((ovDays.length - 1) / 2)] : null; // median day

  // 2) PMS onset: first day after ovulation with Sore Breasts / Bloating / Sweets cluster.
  const pmsRule = LADDER.pms;
  const ovRef = ovAnchor || calendarOv;
  const pmsOnset = days.find((d) =>
    diffDays(d, ovRef) >= pmsRule.minDaysAfterOvulation &&
    signalScore(logs[d].symptoms, pmsRule.weights) >= pmsRule.threshold) || null;

  // 3) Blend the estimates (weighted average, clamped to ±maxShift).
  const W = LADDER.weights;
  const base = parseISO(calendarNext);
  let sum = base * W.calendar;
  let wsum = W.calendar;
  const adjustments = [];
  if (ovAnchor) {
    const est = addDays(ovAnchor, luteal);
    sum += parseISO(est) * W.ovulation; wsum += W.ovulation;
    adjustments.push({ type: 'ovulationConfirmed', date: ovAnchor, estimate: est });
  }
  if (pmsOnset) {
    const est = addDays(pmsOnset, pmsRule.leadDays);
    sum += parseISO(est) * W.pms; wsum += W.pms;
    adjustments.push({ type: 'pmsConfirmed', date: pmsOnset, estimate: est });
  }
  let shift = Math.round((sum / wsum - base) / DAY_MS);
  shift = Math.max(-LADDER.maxShift, Math.min(LADDER.maxShift, shift));
  let nextStart = addDays(calendarNext, shift);

  // never predict the next period before the PMS onset or < 7 days after ovulation
  const ovulation = ovAnchor || addDays(nextStart, -luteal);
  if (diffDays(nextStart, ovulation) < 7) nextStart = addDays(ovulation, 7);
  if (pmsOnset && nextStart <= pmsOnset) nextStart = addDays(pmsOnset, 1);

  return {
    nextStart,
    ovulation,
    ovulationConfirmed: !!ovAnchor,
    pmsOnset,
    shift: diffDays(nextStart, calendarNext),
    adjustments,
  };
}

// ───────────────────────────── timeline ─────────────────────────────

/**
 * Builds a list of cycles (logged + projected) that every view uses.
 * Each cycle: { start, end, next, ovulation, predicted, current }
 */
export function buildTimeline({ periods, nextStart, ovulation, avgCycle, avgPeriod, luteal, today, horizon = 12, slideLate = true }) {
  const cycles = [];
  periods.forEach((p, i) => {
    const isLast = i === periods.length - 1;
    const next = isLast ? nextStart : periods[i + 1].start;
    cycles.push({
      start: p.start,
      end: p.end,
      next,
      ovulation: isLast ? ovulation : addDays(next, -luteal),
      predicted: false,
      current: isLast,
    });
  });
  if (!cycles.length) return cycles;

  // If she is late, the next predicted period slides along with "today" (app view).
  // The bot passes slideLate=false so alerts stay pinned to fixed dates.
  let start = slideLate && nextStart < today ? today : nextStart;
  if (cycles.length) cycles[cycles.length - 1].next = start;
  for (let k = 0; k < horizon; k++) {
    const next = addDays(start, avgCycle);
    cycles.push({
      start,
      end: addDays(start, avgPeriod - 1),
      next,
      ovulation: addDays(next, -luteal),
      predicted: true,
      current: false,
    });
    start = next;
  }
  return cycles;
}

export function findCycle(cycles, date) {
  for (let i = cycles.length - 1; i >= 0; i--) {
    if (cycles[i].start <= date) return date < cycles[i].next || i === cycles.length - 1 ? cycles[i] : null;
  }
  return null;
}

/**
 * Everything the UI needs to know about one calendar day.
 * @returns {null | {date, cycleDay, phase, isPeriod, periodPredicted, isOvulation,
 *   isFertile, isPms, fertility:'low'|'medium'|'high', cycle}}
 */
export function dayInfo(date, cycles, { pmsOnset = null } = {}) {
  const c = findCycle(cycles, date);
  if (!c) return null;
  const cycleDay = diffDays(date, c.start) + 1;
  const isPeriod = date <= c.end;
  const ov = c.ovulation;
  const toOv = diffDays(date, ov);
  const isOvulation = toOv === 0;
  const isFertile = toOv >= -5 && toOv <= 1;
  const daysToNext = diffDays(c.next, date);

  let phase;
  if (isPeriod) phase = 'menstrual';
  else if (toOv >= -1 && toOv <= 2) phase = 'ovulation';
  else if (toOv < -1) phase = 'follicular';
  else phase = 'luteal';

  // Symptom-confirmed PMS overrides the calendar for the current cycle.
  if (!isPeriod && c.current && pmsOnset && date >= pmsOnset) phase = 'luteal';
  const isPms = phase === 'luteal' && (daysToNext <= 7 || (c.current && pmsOnset && date >= pmsOnset));

  let fertility = 'low';
  if (!isPeriod) {
    if (toOv >= -2 && toOv <= 1) fertility = 'high';
    else if (isFertile) fertility = 'medium';
  }

  return {
    date, cycleDay, phase, isPeriod, periodPredicted: isPeriod && c.predicted,
    isOvulation, isFertile: isFertile && !isPeriod, isPms, fertility, daysToNext, cycle: c,
  };
}

// ───────────────────────────── main entry ─────────────────────────────

/**
 * Full analysis of the app state.
 * @param {{periods:Array, logs:object, settings:object}} state
 * @param {string} today ISO date
 */
export function analyze(state, today = localISO()) {
  const settings = state.settings || {};
  const luteal = settings.lutealLength || DEFAULTS.lutealLength;
  const stats = computeStats(state.periods, settings, today);
  const periods = normalizePeriods(state.periods, stats.avgPeriod);
  if (!periods.length) {
    return { hasData: false, stats, periods, cycles: [], today, status: { kind: 'empty' } };
  }

  const last = periods[periods.length - 1];
  const calendarNext = addDays(last.start, stats.avgCycle);
  const ladder = applyHormonalLadder({
    cycleStart: last.start, calendarNext, luteal, logs: state.logs, today,
  });

  const cycles = buildTimeline({
    periods,
    nextStart: ladder.nextStart,
    ovulation: ladder.ovulation,
    avgCycle: stats.avgCycle,
    avgPeriod: stats.avgPeriod,
    luteal,
    today,
  });

  const todayInfo = dayInfo(today, cycles, { pmsOnset: ladder.pmsOnset });
  const nextStart = ladder.nextStart;
  const fertileStart = addDays(ladder.ovulation, -5);
  const fertileEnd = addDays(ladder.ovulation, 1);

  // Hero status
  let status;
  if (today >= last.start && today <= last.end) {
    status = { kind: 'period', day: diffDays(today, last.start) + 1, phase: 'menstrual' };
  } else if (today > nextStart) {
    status = { kind: 'late', days: diffDays(today, nextStart), phase: 'luteal' };
  } else if (today === nextStart) {
    status = { kind: 'dueToday', days: 0, phase: 'luteal' };
  } else {
    status = {
      kind: todayInfo?.phase === 'ovulation' ? 'ovulation' : 'countdown',
      days: diffDays(nextStart, today),
      phase: todayInfo?.phase || 'follicular',
    };
  }
  if (today < last.start) status = { kind: 'countdown', days: diffDays(last.start, today), phase: 'luteal' };

  return {
    hasData: true,
    today,
    stats,
    periods,
    lastPeriod: last,
    cycleDay: diffDays(today, last.start) + 1,
    nextStart,
    calendarNext,
    ovulation: ladder.ovulation,
    ovulationConfirmed: ladder.ovulationConfirmed,
    pmsOnset: ladder.pmsOnset,
    fertileStart,
    fertileEnd,
    shift: ladder.shift,
    adjustments: ladder.adjustments,
    cycles,
    todayInfo,
    status,
    // phase to show "now": while late / due, she is still in the luteal (PMS) phase
    phase: ['late', 'dueToday'].includes(status.kind) ? 'luteal' : status.kind === 'period' ? 'menstrual' : (todayInfo?.phase || status.phase),
    luteal,
  };
}

/** Day info using an analysis object (convenience for the UI). */
export function infoFor(analysis, date) {
  if (!analysis?.hasData) return null;
  return dayInfo(date, analysis.cycles, { pmsOnset: analysis.pmsOnset });
}

// ───────────────────────────── partner alerts ─────────────────────────────

/**
 * Compact forecast used by the bot and the .ics export, built from the few
 * numbers carried by the sync link.
 */
export function forecastFromSync({ lastStart, nextStart, avgCycle, avgPeriod, luteal = DEFAULTS.lutealLength }, today, horizon = 6) {
  const periods = [{ start: lastStart, end: addDays(lastStart, avgPeriod - 1) }];
  return buildTimeline({
    periods, nextStart, ovulation: addDays(nextStart, -luteal),
    avgCycle, avgPeriod, luteal, today, horizon, slideLate: false,
  });
}

/**
 * The 4 default partner alerts per cycle ("PMS-focused"):
 *  pms3        3 days before the period  → BUY FLOWERS
 *  period1     first day of the period   → heating pad + tea
 *  follicular  day after the period ends → plan a date
 *  ovulation   start of the ovulation window → romance
 * Plus her own reminders: herWarning3 (3 days before) and lateNudge (2 days late, no new sync).
 */
export function alertsForDate(date, cycles, { syncedNextStart = null } = {}) {
  const out = [];
  for (const c of cycles) {
    if (c.start === date) out.push({ type: 'period1', to: 'partner', cycleStart: c.start, predicted: c.predicted });
    if (addDays(c.end, 1) === date) out.push({ type: 'follicular', to: 'partner', cycleStart: c.start });
    if (addDays(c.ovulation, -1) === date) out.push({ type: 'ovulation', to: 'partner', cycleStart: c.start });
    if (addDays(c.next, -3) === date) {
      out.push({ type: 'pms3', to: 'partner', cycleStart: c.start });
      out.push({ type: 'herWarning3', to: 'her', cycleStart: c.start });
    }
  }
  if (syncedNextStart && addDays(syncedNextStart, 2) === date) {
    out.push({ type: 'lateNudge', to: 'her', cycleStart: syncedNextStart });
  }
  // de-duplicate (very short cycles can make two rules land on the same day)
  const seen = new Set();
  return out.filter((a) => {
    const k = `${a.type}:${a.to}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Next N period starts (for the .ics export). */
export function upcomingPeriodStarts(analysis, n = 6) {
  if (!analysis?.hasData) return [];
  return analysis.cycles.filter((c) => c.predicted).slice(0, n).map((c) => c.start);
}

// ───────────────────────────── symptom mask (sync link) ─────────────────────────────

export function symptomsToMask(symptoms = []) {
  let mask = 0;
  for (const s of symptoms) {
    const i = SYMPTOM_IDS.indexOf(s);
    if (i >= 0) mask |= 1 << i;
  }
  return mask;
}

export function maskToSymptoms(mask = 0) {
  return SYMPTOM_IDS.filter((_, i) => mask & (1 << i));
}

// ───────────────────────────── partner view ─────────────────────────────

/**
 * Status of her cycle as seen by the partner (bot + his screen), built from the
 * synced forecast only. A period that was due ≤10 days ago without a new log
 * counts as "late" (still luteal); after that the projection takes over.
 * @returns {null | {kind:'period'|'late'|'countdown'|'ovulation', days:number,
 *   cycleDay:number, phase:string, fertility:string, nextStart:string, isPms:boolean}}
 */
export function partnerStatus(cycle, today) {
  if (!cycle?.lastStart || !cycle?.nextStart) return null;
  const cycles = forecastFromSync(cycle, today, 3);
  const info = dayInfo(today, cycles);
  if (!info) return null;
  const lateBy = diffDays(today, cycle.nextStart);
  if (lateBy > 0 && lateBy <= 10) {
    return { kind: 'late', days: lateBy, cycleDay: diffDays(today, cycle.lastStart) + 1, phase: 'luteal', fertility: 'low', nextStart: cycle.nextStart, isPms: true };
  }
  if (info.isPeriod) {
    return { kind: 'period', days: info.cycleDay, cycleDay: info.cycleDay, phase: 'menstrual', fertility: 'low', nextStart: info.cycle.next, isPms: false };
  }
  return {
    kind: info.phase === 'ovulation' ? 'ovulation' : 'countdown',
    days: diffDays(info.cycle.next, today),
    cycleDay: info.cycleDay,
    phase: info.phase,
    fertility: info.fertility,
    nextStart: info.cycle.next,
    isPms: info.isPms,
  };
}
