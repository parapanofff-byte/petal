/**
 * store.jsx — app state (React context) + derived cycle analysis.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { analyze, addDays, localISO, normalizePeriods, computeStats } from './cycleEngine.js';
import { defaultState, loadLocal, saveLocal, saveCloud, clearLocal, clearCloud } from './storage.js';
import { makeT } from './i18n.js';
import { tgUser, requestWriteAccess, inTelegram } from './telegram.js';
import { makePairCode } from './syncCodec.js';
import { apiCall, apiAvailable } from './api.js';
import { buildSyncBody } from './sync.js';

const StoreCtx = createContext(null);

/** Server address handed over by the bot's button: …/petal/?api=https://petal-bot.….workers.dev */
function apiFromLaunchUrl() {
  try {
    const v = new URLSearchParams(window.location.search).get('api');
    return v && /^https:\/\/[a-z0-9.-]+$/i.test(v) ? v : null;
  } catch { return null; }
}

function initialState() {
  let state = loadLocal();
  if (!state) {
    const u = tgUser();
    const lang = (u?.language_code || navigator.language || 'en').startsWith('ru') ? 'ru' : 'en';
    state = defaultState({ lang, name: u?.first_name || '' });
  }
  const api = apiFromLaunchUrl();
  if (api && state.settings.apiUrl !== api) state = { ...state, settings: { ...state.settings, apiUrl: api } };
  return state;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [today, setToday] = useState(localISO());
  const [remote, setRemote] = useState({ status: 'idle', data: null });
  const [toast, setToast] = useState(null);
  const cloudTimer = useRef(null);
  const syncTimer = useRef(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((text, tone = 'ok') => {
    clearTimeout(toastTimer.current);
    setToast({ text, tone, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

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

  const stateRef = useRef(state);
  stateRef.current = state;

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

    setRole: (role) => update((s) => ({ ...s, settings: { ...s.settings, role } })),

    refreshRemote: async () => {
      if (!apiAvailable(stateRef.current.settings)) { setRemote({ status: 'off', data: null }); return null; }
      setRemote((r) => ({ ...r, status: 'loading' }));
      const res = await apiCall(stateRef.current.settings, 'me');
      if (res.ok) {
        setRemote({ status: 'ok', data: res });
        if (res.role === 'partner') update((s) => ({ ...s, remoteCache: { ...res, at: Date.now() } }));
      } else {
        setRemote({ status: 'error', data: null, error: res.error });
      }
      return res;
    },

    sendWish: async (wish) => {
      const body = wish.custom ? { text: wish.text } : { id: wish.id };
      return apiCall(stateRef.current.settings, 'wish', body);
    },
    sendStatus: () => apiCall(stateRef.current.settings, 'status'),
    joinWithCode: async (code) => {
      const res = await apiCall(stateRef.current.settings, 'join', { code });
      if (res.ok) setRemote({ status: 'ok', data: res });
      return res;
    },
    unlinkRemote: async () => {
      const res = await apiCall(stateRef.current.settings, 'unlink');
      if (res.ok) {
        setRemote({ status: 'ok', data: { role: null } });
        update((s) => ({ ...s, remoteCache: null, partner: { ...s.partner, lastSyncPayload: null } }));
      }
      return res;
    },
    pushPrefs: (lang) => apiCall(stateRef.current.settings, 'prefs', { lang }),
    showToast,

    resetAll: async () => {
      clearLocal();
      await clearCloud();
      const fresh = defaultState({ lang: state.settings.lang, name: state.settings.name });
      setState(fresh);
    },
  }), [update, avgPeriodNow, showToast, state.settings.lang, state.settings.name]);

  const analysis = useMemo(() => analyze(state, today), [state, today]);
  const t = useMemo(() => makeT(state.settings.lang), [state.settings.lang]);

  // ask the server who we are once at start (detects a partner opening the app)
  useEffect(() => {
    if (!inTelegram) return;
    actions.refreshRemote().then((res) => {
      if (res?.ok && res.role === 'partner' && stateRef.current.settings.role !== 'her') {
        update((s) => ({ ...s, onboarded: true, settings: { ...s.settings, role: 'partner', lang: res.lang || s.settings.lang } }));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // her app: sync the forecast automatically whenever it changes
  const syncBody = useMemo(() => {
    if (state.settings.role !== 'her' || !state.onboarded) return null;
    return buildSyncBody(state, analysis, today);
  }, [state, analysis, today]);
  const syncKey = syncBody ? JSON.stringify(syncBody) : null;
  const serverForgotHer = remote.status === 'ok' && remote.data?.role !== 'her';

  useEffect(() => {
    if (!syncKey || !apiAvailable(state.settings)) return undefined;
    if (syncKey === state.partner.lastSyncPayload && !serverForgotHer) return undefined;
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(async () => {
      if (!state.partner.lastSyncAt) await requestWriteAccess();
      const res = await apiCall(state.settings, 'sync', JSON.parse(syncKey));
      if (res.ok) {
        setRemote({ status: 'ok', data: res });
        update((s) => ({ ...s, partner: { ...s.partner, lastSyncPayload: syncKey, lastSyncAt: Date.now() } }));
      } else {
        setRemote((r) => ({ ...r, status: 'error', error: res.error }));
      }
    }, 1500);
    return () => clearTimeout(syncTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncKey, serverForgotHer]);

  const value = useMemo(() => ({
    state, analysis, today, t, lang: state.settings.lang, remote, toast, ...actions,
  }), [state, analysis, today, t, actions, remote, toast]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
