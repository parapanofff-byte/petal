import { useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { L } from '../lib/i18n.js';
import { haptic, shareToChat, alertDialog, inTelegram } from '../lib/telegram.js';
import { botLink, invitePayload } from '../lib/syncCodec.js';
import { apiBase } from '../lib/api.js';
import KB from '../data/cycleKnowledgeBase.json';
import { Section, Sheet } from './ui.jsx';

export function statusLine(a, t) {
  if (!a.hasData) return '';
  const s = a.status;
  if (s.kind === 'period') return `${t('periodDay')}: ${t('dayN', { n: s.day })}`;
  if (s.kind === 'late') return `${t('late')} ${t('lateBy', { n: s.days })}`;
  if (s.kind === 'dueToday') return `${t('dueToday')} ${t('today')}`;
  return `${t('periodLabel')} ${t('periodIn', { n: s.days })}`;
}

const ERRORS = {
  no_partner: 'errNoPartner',
  no_api: 'errNoApi',
  not_in_telegram: 'errNotInTelegram',
  network: 'errNetwork',
};

/** Her Partner tab: today's quest for him, wishes (sent instantly by the bot), invite. */
export default function PartnerGuide() {
  const store = useStore();
  const { state, analysis: a, today, t, lang, remote } = store;
  const [want, setWant] = useState(null);
  const [sending, setSending] = useState(false);
  const [customText, setCustomText] = useState('');

  const phaseKey = a.hasData ? a.phase : 'follicular';
  const phase = KB.phases[phaseKey];
  const todaySymptoms = state.logs[today]?.symptoms || [];
  const tipSymptoms = todaySymptoms.filter((id) => KB.symptoms[id]?.partnerTips?.length);
  const bot = state.settings.botUsername || import.meta.env.VITE_BOT_USERNAME || '';
  const name = state.settings.name || (lang === 'ru' ? 'Она' : 'Her');
  const partnerName = remote.data?.role === 'her' ? remote.data.partner?.name : null;
  const serverReady = inTelegram && !!apiBase(state.settings);

  const fail = (err) => { haptic.warn(); alertDialog(t(ERRORS[err] || 'errGeneric')); };

  const doInvite = () => {
    if (!bot) { alertDialog(t('botMissing')); return; }
    haptic.medium();
    store.markInvited();
    shareToChat(t('inviteText', { name }), botLink(bot, invitePayload(state.settings.pairCode)));
  };

  const send = async (w) => {
    if (sending) return;
    setSending(true);
    const res = await store.sendWish(w);
    setSending(false);
    if (res.ok) { haptic.success(); store.showToast(t('wishSent')); setWant(null); } else fail(res.error);
  };

  const sendStatus = async () => {
    haptic.medium();
    const res = await store.sendStatus();
    if (res.ok) { haptic.success(); store.showToast(t('statusSent')); } else fail(res.error);
  };

  const wants = [
    ...KB.wants.map((w) => ({ id: w.id, emoji: w.emoji, text: L(w.text, lang) })),
    ...state.customWants.map((w) => ({ id: w.id, emoji: '💌', text: w.text, custom: true })),
  ];

  return (
    <div className="space-y-4 pb-4">
      <h1 className="h-display px-1 pt-2 text-2xl">{t('partnerTitle')}</h1>

      {/* Connection status */}
      <section className={`card ${partnerName ? '!bg-sage/70' : ''}`}>
        {partnerName ? (
          <div className="flex items-center gap-3">
            <span className="text-3xl">💞</span>
            <div>
              <div className="font-extrabold">{t('connectedWith', { name: partnerName })}</div>
              <div className="text-xs text-muted">{t('autoSyncOn')}</div>
            </div>
          </div>
        ) : (
          <>
            <div className="h-display text-lg">{t('connectTitle')}</div>
            <p className="mt-1 text-sm text-muted">{t('connectSub')}</p>
            {!serverReady && <p className="mt-2 rounded-2xl bg-peach/70 p-3 text-xs font-semibold">⚠️ {t(inTelegram ? 'errNoApi' : 'errNotInTelegram')}</p>}
            <button type="button" className="btn-primary mt-3 w-full" onClick={doInvite}>💌 {t('step2')}</button>
            <p className="mt-2 text-center text-xs text-muted">{state.partner.invitedAt ? t('inviteWaiting') : t('step2Hint')}</p>
            {state.partner.invitedAt && (
              <button type="button" className="btn-ghost mt-1 w-full !py-2 text-sm" onClick={() => store.refreshRemote()}>🔄 {t('checkAgain')}</button>
            )}
          </>
        )}
        <div className="mt-4 border-t border-line pt-3">
          <div className="label mb-1.5">{t('alertsHeTitle')}</div>
          <ul className="space-y-1 text-sm">{t('alertsHe').map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>

      {/* Wishes */}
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
          <input className="input !py-2.5" maxLength={80} placeholder={t('customWantPlaceholder')} value={customText}
            onChange={(e) => setCustomText(e.target.value)} />
          <button type="submit" className="btn-soft shrink-0 !px-4">＋</button>
        </form>
      </Section>

      {/* What he sees today */}
      <section className="card bg-gradient-to-br from-blush to-lav">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{phase.emoji}</span>
          <div>
            <div className="label !text-ink/60">{t('bfQuest')}</div>
            <div className="h-display text-xl">{L(phase.quest.title, lang)}</div>
            <div className="text-xs font-bold text-ink/60">{L(phase.name, lang)}{a.hasData ? ` · ${statusLine(a, t)}` : ''}</div>
          </div>
        </div>
        <ul className="mt-3 space-y-2">
          {phase.quest.actions.map((x, i) => (
            <li key={i} className="rounded-2xl bg-card/70 px-3 py-2 text-sm font-semibold">{L(x, lang)}</li>
          ))}
        </ul>
        {partnerName && (
          <button type="button" className="btn-primary mt-4 w-full" onClick={sendStatus}>📤 {t('sendStatusToHim')}</button>
        )}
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
          <p className="mt-3 text-xs text-muted">{state.settings.shareSymptoms ? t('symptomsShared') : t('symptomsPrivate')}</p>
        </Section>
      )}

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
            <p className="text-sm text-muted">{partnerName ? t('wishPreview', { name: partnerName }) : t('errNoPartner')}</p>
            <button type="button" className="btn-primary w-full" disabled={sending || !partnerName} onClick={() => send(want)}>
              {sending ? '…' : `🚨 ${t('sendWish')}`}
            </button>
            {want.custom && (
              <button type="button" className="btn-ghost w-full text-sm" onClick={() => { store.removeCustomWant(want.id); setWant(null); }}>
                🗑 {t('deleteWish')}
              </button>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}
