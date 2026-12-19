/**
 * sync.js — what her app sends to the Worker (automatically, after changes).
 * Only forecast numbers + settings; symptoms only when she enables sharing.
 */
export function buildSyncBody(state, analysis, today) {
  if (!analysis?.hasData) return null;
  const s = state.settings;
  const log = state.logs[today];
  return {
    code: s.pairCode,
    name: s.name || '',
    lang: s.lang,
    tz: -new Date().getTimezoneOffset(),
    alertHour: s.alertHour,
    shareSymptoms: !!s.shareSymptoms,
    cycle: {
      lastStart: analysis.lastPeriod.start,
      nextStart: analysis.nextStart,
      avgCycle: analysis.stats.avgCycle,
      avgPeriod: analysis.stats.avgPeriod,
      luteal: analysis.luteal,
    },
    symptoms: s.shareSymptoms && log?.symptoms?.length ? { date: today, list: log.symptoms } : null,
  };
}
