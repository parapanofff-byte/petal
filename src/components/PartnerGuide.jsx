import { useMemo, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { L, relativeTime } from '../lib/i18n.js';
import { haptic, openTgLink, shareToChat, alertDialog } from '../lib/telegram.js';
import { encodeSync, botLink, invitePayload, wantPayload, customWantPayload } from '../lib/syncCodec.js';
import KB from '../data/cycleKnowledgeBase.json';
import { Section, Sheet } from './ui.jsx';

/** Builds the deep-link payload that carries her forecast to the bot. */
export function buildSyncPayload(state, analysis, today) {
  if (!analysis.hasData) return null;
  const log = state.logs[today];
  return encodeSync({
    code: state.settings.pairCode,
    lastStart: analysis.lastPeriod.start,
    nextStart: analysis.nextStart,
    avgCycle: analysis.stats.avgCycle,
    avgPeriod: analysis.stats.avgPeriod,
    luteal: analysis.luteal,
    shareSymptoms: state.settings.shareSymptoms,
    lang: state.settings.lang,
    tzOffset: -new Date().getTimezoneOffset(),
    alertHour: state.settings.alertHour,
    symptomDate: log?.symptoms?.length ? today : null,
    symptoms: log?.symptoms || [],
  });
}

function statusLine(a, t) {
  if (!a.hasData) return '';
  const s = a.status;
  if (s.kind === 'period') return `${t('periodDay')}: ${t('dayN', { n: s.day })}`;
  if (s.kind === 'late') return `${t('late')} ${t('lateBy', { n: s.days })}`;
  if (s.kind === 'dueToday') return `${t('dueToday')} ${t('today')}`;
  return `${t('periodLabel')} ${t('periodIn', { n: s.days })}`;
}

function StepButton({ n, done, title, hint, onClick, disabled }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl bg-bg p-3 text-left transition active:scale-[.98] disabled:opacity-40">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${done ? 'bg-emerald-500 text-white' : 'bg-rose text-white'}`}>
        {done ? '✓' : n}
      </span>
      <span>
        <span className="block font-bold">{title}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
    </button>
  );
}

export default function PartnerGuide() {
  const store = useStore();
  const { state, analysis: a, today, t, lang } = store;
  const [want, setWant] = useState(null);
  const [customText, setCustomText] = useState('');

  const phaseKey = a.hasData ? a.phase : 'follicular';
  const phase = KB.phases[phaseKey];
  const todaySymptoms = state.logs[today]?.symptoms || [];
  const tipSymptoms = todaySymptoms.filter((id) => KB.symptoms[id]?.partnerTips?.length);
  const bot = state.settings.botUsername || import.meta.env.VITE_BOT_USERNAME || '';
  const name = state.settings.name || (lang === 'ru' ? 'Она' : 'Her');

  const syncPayload = useMemo(() => {
    try { return buildSyncPayload(state, a, today); } catch { return null; }
  }, [state, a, today]);
  const synced = !!state.partner.lastSyncAt;
  const outdated = synced && syncPayload && syncPayload !== state.partner.lastSyncPayload;

  const needBot = () => {
    if (!bot) { alertDialog(t('botMissing')); return true; }
    return false;
  };

  const doSync = () => {
    if (needBot() || !syncPayload) return;
    haptic.medium();
    store.markSynced(syncPayload);
    openTgLink(botLink(bot, syncPayload));
  };

  const doInvite = () => {
    if (needBot()) return;
    haptic.medium();
    store.markInvited();
    shareToChat(t('inviteText', { name }), botLink(bot, invitePayload(state.settings.pairCode)));
  };

  const doShare = () => {
    haptic.medium();
    const lines = [
      t('shareCardHeader', { name }),
      '',
      `${t('currentPhase')}: ${phase.emoji} ${L(phase.name, lang)}${a.hasData ? ` (${statusLine(a, t)})` : ''}`,
      `${t('boyfriendQuestLine')}: ${L(phase.shareLine, lang)}`,
      '',
      ...phase.quest.actions.slice(0, 3).map((x) => `• ${L(x, lang)}`),
    ];
    if (state.settings.shareSymptoms && todaySymptoms.length) {
      lines.push('', `${t('sheFeels')}: ${todaySymptoms.map((id) => `${KB.symptoms[id].emoji} ${L(KB.symptoms[id].label, lang)}`).join(', ')}`);
      for (const id of tipSymptoms.slice(0, 3)) lines.push(`→ ${L(KB.symptoms[id].partnerTips[0], lang)}`);
    }
    shareToChat(lines.join('\n'), bot ? botLink(bot) : '');
  };

  const sendWantBot = (w) => {
    if (needBot()) return;
    const payload = w.custom ? customWantPayload(w.text) : wantPayload(w.id);
    if (!payload) return;
    haptic.success();
    openTgLink(botLink(bot, payload));
    setWant(null);
  };

  const sendWantChat = (w) => {
    haptic.success();
    shareToChat(`🚨 ${name}: ${w.emoji || '💌'} ${w.text}`);
    setWant(null);
  };

  const wants = [
    ...KB.wants.map((w) => ({ id: w.id, emoji: w.emoji, text: L(w.text, lang) })),
    ...state.customWants.map((w) => ({ id: w.id, emoji: '💌', text: w.text, custom: true })),
  ];

  return (
    <div className="space-y-4 pb-4">
      <h1 className="h-display px-1 pt-2 text-2xl">{t('partnerTitle')}</h1>

      {/* Today's quest */}
      <section className="card bg-gradient-to-br from-blush to-lav">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{phase.emoji}</span>
          <div>
            <div className="label !text-ink/60">{t('bfQuest')}</div>
            <div className="h-display text-xl">{L(phase.quest.title, lang)}</div>
            <div className="text-xs font-bold text-ink/60">{L(phase.name, lang)}{a.hasData ? ` · ${statusLine(a, t)}` : ''}</div>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed">{L(phase.herState, lang)}</p>
        <ul className="mt-3 space-y-2">
          {phase.quest.actions.map((x, i) => (
            <li key={i} className="rounded-2xl bg-card/70 px-3 py-2 text-sm font-semibold">{L(x, lang)}</li>
          ))}
        </ul>
        {phase.quest.avoid?.length > 0 && (
          <div className="mt-3 text-sm">
            <div className="label mb-1 !text-ink/60">🚫 {t('avoid')}</div>
            {phase.quest.avoid.map((x, i) => <div key={i}>• {L(x, lang)}</div>)}
          </div>
        )}
        <button type="button" className="btn-primary mt-4 w-full" onClick={doShare}>📤 {t('shareStatus')}</button>
      </section>

      {tipSymptoms.length > 0 && (
        <Section title={t('symptomTips')}>
          <div className="space-y-3">
            {tipSymptoms.map((id) => (
              <div key={id}>
                <div className="font-bold">{KB.symptoms[id].emoji} {L(KB.symptoms[id].label, lang)}</div>
                <ul className="mt-1 space-y-0.5 text-sm text-ink/80">
                  {KB.symptoms[id].partnerTips.map((tip, i) => <li key={i}>• {L(tip, lang)}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Wants */}
      <Section title={t('wantsTitle')}>
        <p className="-mt-1 mb-3 text-sm text-muted">{t('wantsSub')}</p>
        <div className="grid grid-cols-2 gap-2">
          {wants.map((w) => (
            <button key={w.id} type="button" onClick={() => { haptic.tap(); setWant(w); }}
              className="flex items-center gap-2 rounded-2xl bg-bg px-3 py-3 text-left text-sm font-bold active:scale-[.97]">
              <span className="text-xl">{w.emoji}</span><span className="leading-tight">{w.text}</span>
            </button>
          ))}
        </div>
        <form className="mt-3 flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (customText.trim()) { store.addCustomWant(customText); setCustomText(''); haptic.success(); }
        }}>
          <input className="input !py-2.5" maxLength={60} placeholder={t('customWantPlaceholder')} value={customText}
            onChange={(e) => setCustomText(e.target.value)} />
          <button type="submit" className="btn-soft shrink-0 !px-4">＋</button>
        </form>
      </Section>

      {/* Connect */}
      <Section title={t('connectTitle')}>
        <p className="-mt-1 mb-3 text-sm text-muted">{t('connectSub')}</p>
        <div className="space-y-2">
          <StepButton n={1} done={synced} title={t('step1')} hint={t('step1Hint')} onClick={doSync} disabled={!a.hasData} />
          <StepButton n={2} done={!!state.partner.invitedAt} title={t('step2')} hint={t('step2Hint')} onClick={doInvite} />
        </div>
        {synced && (
          <div className={`mt-3 rounded-2xl p-3 text-sm ${outdated ? 'bg-peach/70' : 'bg-sage/70'}`}>
            <div className="font-bold">{outdated ? `⚠️ ${t('syncOutdated')}` : `✓ ${t('syncedAt', { when: relativeTime(state.partner.lastSyncAt, lang) })}`}</div>
            {outdated && <button type="button" className="btn-primary mt-2 w-full !py-2.5" onClick={doSync}>🔄 {t('syncNow')}</button>}
          </div>
        )}
        <div className="mt-4">
          <div className="label mb-1.5">{t('alertsHeTitle')}</div>
          <ul className="space-y-1 text-sm">{t('alertsHe').map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </Section>

      {/* Learn */}
      <Section title={t('allPhases')}>
        <div className="space-y-2">
          {Object.entries(KB.phases).map(([key, p]) => (
            <details key={key} className="rounded-2xl bg-bg p-3" open={key === phaseKey}>
              <summary className="cursor-pointer font-bold">{p.emoji} {L(p.name, lang)} <span className="text-xs font-semibold text-muted">· {L(p.days, lang)}</span></summary>
              <p className="mt-2 text-sm text-ink/80">{L(p.hormones, lang)}</p>
              <p className="mt-2 text-sm"><b>{L(p.quest.title, lang)}:</b> {p.quest.actions.map((x) => L(x, lang)).join(' · ')}</p>
            </details>
          ))}
        </div>
      </Section>

      <Sheet open={!!want} onClose={() => setWant(null)} title={want ? `${want.emoji} ${want.text}` : ''}>
        {want && (
          <div className="space-y-3">
            {(() => {
              const fits = !want.custom || !!customWantPayload(want.text);
              return (
                <button type="button" className="btn-primary w-full flex-col !gap-0" disabled={!fits} onClick={() => sendWantBot(want)}>
                  <span>🤖 {t('viaBot')}</span>
                  <span className="text-xs font-semibold opacity-80">{fits ? t('viaBotHint') : t('tooLongForBot')}</span>
                </button>
              );
            })()}
            <button type="button" className="btn-soft w-full flex-col !gap-0" onClick={() => sendWantChat(want)}>
              <span>💬 {t('viaChat')}</span>
              <span className="text-xs font-semibold opacity-70">{t('viaChatHint')}</span>
            </button>
            {want.custom && (
              <button type="button" className="btn-ghost w-full text-sm" onClick={() => { store.removeCustomWant(want.id); setWant(null); }}>
                🗑 {t('removePeriod').split(' ')[0]}
              </button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}
