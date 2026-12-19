/**
 * store.jsx — app state (React context) + derived cycle analysis.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { analyze, addDays, localISO, normalizePeriods, computeStats } from './cycleEngine.js';
import { defaultState, loadLocal, saveLocal, saveCloud, clearLocal, clearCloud } from './storage.js';
import { makeT } from './i18n.js';
import { tgUser } from './telegram.js';
import { makePairCode } from './syncCodec.js';

const StoreCtx = createContext(null);

function initialState() {
  const local = loadLocal();
  if (local) return local;
  const u = tgUser();
  const lang = (u?.language_code || navigator.language || 'en').startsWith('ru') ? 'ru' : 'en';
  return defaultState({ lang, name: u?.first_name || '' });
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [today, setToday] = useState(localISO());
  const cloudTimer = useRef(null);

  // persist locally right away, mirror to Telegram cloud a moment later
  useEffect(() => {
    saveLocal(state);
    clearTimeout(cloudTimer.current);
    cloudTimer.current = setTimeout(() => { saveCloud(state); }, 2500);
    return () => clearTimeout(cloudTimer.current);
  }, [state]);

  // roll "today" over at midnight / when the app comes back to the foreground
  useEffect(() => {
    const tick = () => setToday(localISO());
    const id = setInterval(tick, 60000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, []);

  const update = useCallback((fn) => {
    setState((s) => ({ ...fn(s), updatedAt: Date.now() }));
  }, []);

  const avgPeriodNow = useCallback((s) => computeStats(s.periods, s.settings, localISO()).avgPeriod, []);

  const actions = useMemo(() => ({
    replace: (next) => setState({ ...next, updatedAt: Date.now() }),

    setSettings: (patch) => update((s) => ({ ...s, settings: { ...s.settings, ...patch } })),

    completeOnboarding: () => update((s) => ({ ...s, onboarded: true })),
    restartOnboarding: () => update((s) => ({ ...s, onboarded: false })),

    /** One-tap: logs a period starting `date` with an auto end (avg duration). */
    logPeriodStart: (date) => update((s) => {
      const periods = normalizePeriods(s.periods, s.settings.periodLength);
      // already inside a logged period → nothing to do
      if (periods.some((p) => date >= p.start && date <= p.end)) return s;
      const len = avgPeriodNow(s);
      let end = addDays(date, len - 1);
      // don't let the auto end run into the next logged period
      const nextP = periods.find((p) => p.start > date);
      if (nextP && end >= nextP.start) end = addDays(nextP.start, -1);
      return { ...s, periods: [...s.periods, { start: date, end, endAuto: true }] };
    }),

    setPeriodEnd: (start, end) => update((s) => ({
      ...s,
      periods: s.periods.map((p) => (p.start === start ? { ...p, end, endAuto: false } : p)),
    })),

    setPeriodStart: (oldStart, newStart) => update((s) => ({
      ...s,
      periods: s.periods.map((p) => (p.start === oldStart ? { ...p, start: newStart, end: p.end && p.end < newStart ? newStart : p.end } : p)),
    })),

    removePeriod: (start) => update((s) => ({ ...s, periods: s.periods.filter((p) => p.start !== start) })),

    addPeriodStarts: (dates, length) => update((s) => {
      const existing = new Set(s.periods.map((p) => p.start));
      const add = dates.filter((d) => !existing.has(d))
        .map((d) => ({ start: d, end: addDays(d, (length || s.settings.periodLength) - 1), endAuto: true }));
      return { ...s, periods: [...s.periods, ...add] };
    }),

    setPeriods: (periods) => update((s) => ({ ...s, periods })),

    toggleSymptom: (date, id) => update((s) => {
      const log = s.logs[date] || { symptoms: [], note: '' };
      const has = log.symptoms.includes(id);
      const symptoms = has ? log.symptoms.filter((x) => x !== id) : [...log.symptoms, id];
      const logs = { ...s.logs, [date]: { ...log, symptoms } };
      if (!symptoms.length && !log.note) delete logs[date];
      return { ...s, logs };
    }),

    setNote: (date, note) => update((s) => {
      const log = s.logs[date] || { symptoms: [], note: '' };
      const logs = { ...s.logs, [date]: { ...log, note } };
      if (!note && !log.symptoms.length) delete logs[date];
      return { ...s, logs };
    }),

    setBaseline: (phase, list) => update((s) => ({ ...s, baseline: { ...s.baseline, [phase]: list } })),

    addCustomWant: (text) => update((s) => ({
      ...s, customWants: [...s.customWants, { id: `c${Date.now().toString(36)}`, text: text.trim() }],
    })),
    removeCustomWant: (id) => update((s) => ({ ...s, customWants: s.customWants.filter((w) => w.id !== id) })),

    markSynced: (payload) => update((s) => ({ ...s, partner: { ...s.partner, lastSyncPayload: payload, lastSyncAt: Date.now() } })),
    markInvited: () => update((s) => ({ ...s, partner: { ...s.partner, invitedAt: Date.now() } })),
    resetPairing: () => update((s) => ({
      ...s,
      settings: { ...s.settings, pairCode: makePairCode() },
      partner: { lastSyncPayload: null, lastSyncAt: null, invitedAt: null },
    })),

    resetAll: async () => {
      clearLocal();
      await clearCloud();
      const fresh = defaultState({ lang: state.settings.lang, name: state.settings.name });
      setState(fresh);
    },
  }), [update, avgPeriodNow, state.settings.lang, state.settings.name]);

  const analysis = useMemo(() => analyze(state, today), [state, today]);
  const t = useMemo(() => makeT(state.settings.lang), [state.settings.lang]);

  const value = useMemo(() => ({
    state, analysis, today, t, lang: state.settings.lang, ...actions,
  }), [state, analysis, today, t, actions]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
