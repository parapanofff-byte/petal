import { useEffect, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { addDays, localISO, partnerStatus } from '../lib/cycleEngine.js';
import { L, fmtDate, fmtLong, relativeTime } from '../lib/i18n.js';
import { haptic, confirmDialog, tgUser, inTelegram, startParam } from '../lib/telegram.js';
import KB from '../data/cycleKnowledgeBase.json';
import { Section, Segmented } from './ui.jsx';
import { apiBase } from '../lib/api.js';
import { whyFor } from './SymptomInsights.jsx';

/** His screen: her phase, today's quest, her wishes. No cycle data entry at all. */
export default function PartnerHome() {
  const store = useStore();
  const { state, remote, t, lang } = store;
  const [code, setCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinErr, setJoinErr] = useState('');
  const today = localISO();
  const me = tgUser();

  // live data from the server, or the last copy we saw (works offline)
  const data = remote.data?.role === 'partner' ? remote.data : state.remoteCache;
  const linked = data?.role === 'partner';
  const herName = data?.her?.name || (lang === 'ru' ? 'Она' : 'She');
  const st = linked && data.cycle ? partnerStatus(data.cycle, today) : null;
  const phase = st ? KB.phases[st.phase] : null;

  // refresh when he comes back to the app
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === 'visible') store.refreshRemote(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // opened via t.me/<bot>/<app>?startapp=p_<code> → join automatically
  useEffect(() => {
    const sp = startParam();
    if (!linked && sp.startsWith('p_')) join(sp.slice(2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function join(c) {
    const clean = String(c).trim().toLowerCase().replace(/^.*p_/, '');
    if (!clean) return;
    setJoining(true); setJoinErr('');
    const res = await store.joinWithCode(clean);
    setJoining(false);
    if (res.ok) { haptic.success(); store.refreshRemote(); return; }
    haptic.warn();
    const reason = { no_api: t('errNoApi'), not_in_telegram: t('errNotInTelegram'), network: t('errNetwork') }[res.error];
    setJoinErr(reason || `${t('pmJoinFailed')} (${res.error || res.message || 'error'})`);
  }

  const switchLang = (v) => { store.setSettings({ lang: v }); store.pushPrefs(v); };

  let heroTop = ''; let heroBig = ''; let tone = 'text-ink';
  if (st) {
    if (st.kind === 'period') { heroTop = t('pmHerPeriod'); heroBig = t('dayN', { n: st.days }); tone = 'text-rose'; }
    else if (st.kind === 'late') { heroTop = t('late'); heroBig = t('lateBy', { n: st.days }); tone = 'text-rose'; }
    else { heroTop = t('pmHerPeriodIn'); heroBig = t('periodIn', { n: st.days }); if (st.kind === 'ovulation') tone = 'text-lavdeep'; }
  }

  const symptoms = linked && data.shareSymptoms && data.symptoms && (data.symptoms.date === today || data.symptoms.date === addDays(today, -1))
    ? data.symptoms.list : [];
  const nextFlowers = st ? addDays(st.nextStart, -3) : null;

  return (
    <div className="mx-auto min-h-full max-w-md space-y-4 px-4 pb-10 pt-4">
      <header className="px-1">
        <div className="text-sm font-semibold text-muted">{fmtLong(today, lang)}</div>
        <h1 className="h-display text-2xl">{t('pmHello', { name: me?.first_name || '' })} 💙</h1>
      </header>

      {!linked && (
        <section className="card animate-pop">
          <div className="text-4xl">💌</div>
          <h2 className="h-display mt-2 text-xl">{t('pmNotLinked')}</h2>
          <p className="mt-1 text-sm text-muted">{t('pmNotLinkedSub')}</p>
          {!inTelegram && <p className="mt-2 rounded-2xl bg-peach/70 p-3 text-xs font-semibold">⚠️ {t('errNotInTelegram')}</p>}
          <div className="mt-4 flex gap-2">
            <input className="input !py-2.5 font-mono" placeholder={t('pmEnterCode')} value={code} onChange={(e) => setCode(e.target.value)} />
            <button type="button" className="btn-primary shrink-0 !px-4" disabled={!code.trim() || joining} onClick={() => join(code)}>
              {joining ? '…' : t('pmJoin')}
            </button>
          </div>
          {joinErr && <p className="mt-2 text-sm font-semibold text-rose">{joinErr}</p>}
          <button type="button" className="btn-ghost mt-2 w-full !py-2 text-sm" onClick={() => store.refreshRemote()}>🔄 {t('checkAgain')}</button>
          <button type="button" className="btn-ghost w-full !py-2 text-xs !text-muted" onClick={() => store.setRole(null)}>{t('pmWrongRole')}</button>
        </section>
      )}

      {linked && !st && (
        <section className="card"><p className="text-sm">{t('pmNoCycle', { name: herName })}</p></section>
      )}

      {st && phase && (
        <>
          <section className="card flex flex-col items-center bg-gradient-to-b from-blush/80 to-lav/70 text-center">
            <div className="text-5xl">{phase.emoji}</div>
            <div className="mt-2 text-sm font-bold text-ink/60">{herName} · {heroTop}</div>
            <div className={`h-display text-3xl ${tone}`}>{heroBig}</div>
            <div className="mt-1 text-sm font-bold">{L(phase.name, lang)}</div>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">{L(phase.herState, lang)}</p>
          </section>

          <Section title={`${t('bfQuest')}: ${L(phase.quest.title, lang)}`}>
            <ul className="space-y-2">
              {phase.quest.actions.map((x, i) => (
                <li key={i} className="rounded-2xl bg-bg px-3 py-2.5 text-sm font-semibold">{L(x, lang)}</li>
              ))}
            </ul>
            {phase.quest.avoid?.length > 0 && (
              <div className="mt-3 text-sm">
                <div className="label mb-1">🚫 {t('avoid')}</div>
                {phase.quest.avoid.map((x, i) => <div key={i}>• {L(x, lang)}</div>)}
              </div>
            )}
          </Section>

          {symptoms.length > 0 && (
            <Section title={t('pmSheFeels', { name: herName })}>
              <div className="space-y-3">
                {symptoms.map((id) => {
                  const s = KB.symptoms[id];
                  if (!s) return null;
                  return (
                    <div key={id} className="rounded-2xl bg-bg p-3">
                      <div className="font-extrabold">{s.emoji} {L(s.label, lang)}</div>
                      <p className="mt-1 text-xs leading-relaxed text-ink/70">{whyFor(id, st.phase, lang)}</p>
                      <ul className="mt-2 space-y-0.5 text-sm font-semibold">
                        {(s.partnerTips || []).map((tip, i) => <li key={i}>→ {L(tip, lang)}</li>)}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          <Section title={t('pmUpcoming')}>
            <div className="space-y-2 text-sm">
              {nextFlowers && nextFlowers >= today && <div className="flex justify-between rounded-2xl bg-bg px-3 py-2.5"><span>💐 {t('pmNextFlowers')}</span><b>{fmtDate(nextFlowers, lang)}</b></div>}
              <div className="flex justify-between rounded-2xl bg-bg px-3 py-2.5"><span>🩸 {t('pmNextPeriod')}</span><b>{fmtDate(st.nextStart, lang)}</b></div>
            </div>
          </Section>
        </>
      )}

      {linked && (
        <Section title={t('pmWishes', { name: herName })}>
          {data.wishes?.length ? (
            <ul className="space-y-2">
              {data.wishes.map((w, i) => (
                <li key={i} className="flex items-center justify-between gap-3 rounded-2xl bg-bg px-3 py-2.5 text-sm">
                  <span className="font-bold">{w.emoji} {typeof w.text === 'string' ? w.text : L(w.text, lang)}</span>
                  <span className="shrink-0 text-xs text-muted">{relativeTime(w.at, lang)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">{t('pmNoWishes')}</p>}
        </Section>
      )}

      {phase && (
        <details className="card">
          <summary className="cursor-pointer font-bold">{t('yourBody')}: {L(phase.name, lang)}</summary>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">{L(phase.hormones, lang)}</p>
        </details>
      )}

      <Section title={t('settingsTitle')}>
        <div className="label mb-2">{t('language')}</div>
        <Segmented value={lang} onChange={switchLang} options={[{ value: 'en', label: 'English' }, { value: 'ru', label: 'Русский' }]} />
        <div className="label mb-2 mt-4">{t('botServer')}</div>
        <input className="input text-sm" value={state.settings.apiUrl} placeholder="https://petal-bot.you.workers.dev"
          onChange={(e) => store.setSettings({ apiUrl: e.target.value.trim() })} onBlur={() => store.refreshRemote()} />
        <div className={`mt-1 text-xs font-bold ${remote.status === 'ok' ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted'}`}>
          {remote.status === 'ok' ? `✓ ${t('serverOk')}` : `○ ${t('serverOff')}${apiBase(state.settings) ? (remote.error ? ` (${remote.error})` : '') : ` (${t('errNoApi')})`}`}
        </div>
        {linked && (
          <button type="button" className="btn-ghost mt-4 w-full text-sm" onClick={async () => {
            if (await confirmDialog(t('pmUnlinkConfirm'))) { await store.unlinkRemote(); haptic.warn(); }
          }}>{t('pmUnlink')}</button>
        )}
      </Section>

      {remote.status === 'ok' && <p className="text-center text-[11px] text-muted">{t('pmUpdated')}</p>}
      <p className="px-2 text-center text-[11px] text-muted">{L(KB.disclaimer, lang)}</p>
    </div>
  );
}
