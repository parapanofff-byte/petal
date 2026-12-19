import { useRef, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { upcomingPeriodStarts } from '../lib/cycleEngine.js';
import { L, fmtDate } from '../lib/i18n.js';
import { alertDialog, cloudAvailable, confirmDialog, haptic, inTelegram, openExternal } from '../lib/telegram.js';
import { copyText, downloadText, exportJSON, importJSON, loadCloud } from '../lib/storage.js';
import { apiBase } from '../lib/api.js';
import { buildIcs, icsHash } from '../lib/ics.js';
import KB from '../data/cycleKnowledgeBase.json';
import { Section, Segmented, Sheet, Stepper, Toggle } from './ui.jsx';

function Row({ label, hint, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <div className="text-sm font-bold">{label}</div>
        {hint && <div className="text-xs text-muted">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function Settings() {
  const store = useStore();
  const { state, analysis, today, t, lang, remote } = store;
  const s = state.settings;
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [addPast, setAddPast] = useState('');
  const fileRef = useRef(null);

  const restore = async (obj) => {
    if (!obj) { haptic.warn(); await alertDialog(t('importFailed')); return; }
    store.replace({ ...obj, onboarded: true });
    haptic.success();
    await alertDialog(t('importDone'));
  };

  const doIcs = () => {
    const starts = upcomingPeriodStarts(analysis, 6);
    if (!starts.length) return;
    haptic.medium();
    if (inTelegram) {
      // Telegram's in-app web view blocks downloads → open our page in the real browser
      const url = `${window.location.origin}${window.location.pathname}${icsHash(starts, lang, s.alertHour)}`;
      openExternal(url);
    } else {
      downloadText('petal-reminders.ics', buildIcs(starts, lang, s.alertHour), 'text/calendar');
    }
  };

  const periodsDesc = [...analysis.periods].reverse();

  return (
    <div className="space-y-4 pb-4">
      <h1 className="h-display px-1 pt-2 text-2xl">{t('settingsTitle')}</h1>

      <Section>
        <div className="label mb-2">{t('language')}</div>
        <Segmented value={lang} onChange={(v) => { store.setSettings({ lang: v }); store.pushPrefs(v); }}
          options={[{ value: 'en', label: 'English' }, { value: 'ru', label: 'Русский' }]} />
        <div className="label mb-2 mt-4">{t('yourName')}</div>
        <input className="input" value={s.name} maxLength={30} onChange={(e) => store.setSettings({ name: e.target.value })} />
      </Section>

      <Section title={t('cycleSettings')}>
        <Row label={t('defaultPeriodLen')}>
          <Stepper value={s.periodLength} min={2} max={10} onChange={(v) => store.setSettings({ periodLength: v })} />
        </Row>
        <Row label={t('defaultCycleLen')}>
          <Stepper value={s.cycleLength} min={18} max={45} onChange={(v) => store.setSettings({ cycleLength: v })} />
        </Row>
        <Row label={t('lutealLen')} hint={t('lutealHint')}>
          <Stepper value={s.lutealLength} min={10} max={16} onChange={(v) => store.setSettings({ lutealLength: v })} />
        </Row>
      </Section>

      <Section title={t('partnerSettings')}>
        <div className="label mb-2">{t('botUsername')}</div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-muted">@</span>
          <input className="input" value={s.botUsername} placeholder="my_petal_bot"
            onChange={(e) => store.setSettings({ botUsername: e.target.value.replace(/^@/, '').trim() })} />
        </div>
        <div className="label mb-2 mt-4">{t('botServer')}</div>
        <input className="input text-sm" value={s.apiUrl} placeholder={import.meta.env.VITE_API_URL || 'https://petal-bot.you.workers.dev'}
          onChange={(e) => store.setSettings({ apiUrl: e.target.value.trim() })} onBlur={() => store.refreshRemote()} />
        <div className="mt-1 text-xs text-muted">{t('botServerHint')}</div>
        <div className={`mt-2 text-xs font-bold ${remote.status === 'ok' ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted'}`}>
          {remote.status === 'ok' ? `✓ ${t('serverOk')}` : `○ ${t('serverOff')}${apiBase(s) ? (remote.error ? ` (${remote.error})` : '') : ` (${t('errNoApi')})`}`}
        </div>
        <div className="mt-3 divide-y divide-line">
          <Row label={t('shareSymptoms')} hint={t('shareSymptomsHint')}>
            <Toggle checked={s.shareSymptoms} onChange={(v) => store.setSettings({ shareSymptoms: v })} />
          </Row>
          <Row label={t('alertHour')}>
            <Stepper value={s.alertHour} min={6} max={22} onChange={(v) => store.setSettings({ alertHour: v })}
              format={(h) => `${String(h).padStart(2, '0')}:00`} />
          </Row>
          <Row label={t('pairCode')} hint={<code className="font-mono">{s.pairCode}</code>}>
            <button type="button" className="btn-ghost !px-2 !py-1 text-sm" onClick={async () => {
              if (await confirmDialog(t('resetPairingConfirm'))) { store.resetPairing(); haptic.warn(); }
            }}>{t('resetPairing')}</button>
          </Row>
        </div>
      </Section>

      <Section title={t('reminders')}>
        <button type="button" className="btn-soft w-full flex-col !gap-0" disabled={!analysis.hasData} onClick={doIcs}>
          <span>📅 {t('addIcs')}</span>
          <span className="text-xs font-semibold opacity-70">{t('icsHint')}</span>
        </button>
      </Section>

      <Section title={t('history')}>
        <div className="flex gap-2">
          <input type="date" className="input !py-2" max={today} value={addPast} onChange={(e) => setAddPast(e.target.value)} />
          <button type="button" className="btn-soft shrink-0 !px-4" disabled={!addPast} onClick={() => {
            store.logPeriodStart(addPast); setAddPast(''); haptic.success();
          }}>＋</button>
        </div>
        <div className="mt-3 max-h-72 space-y-1.5 overflow-y-auto">
          {periodsDesc.length === 0 && <p className="text-sm text-muted">{t('noPeriods')}</p>}
          {periodsDesc.map((p, i) => {
            const prev = periodsDesc[i + 1];
            const cycleLen = prev ? Math.round((Date.parse(p.start) - Date.parse(prev.start)) / 86400000) : null;
            return (
              <div key={p.start} className="flex items-center justify-between rounded-2xl bg-bg px-3 py-2 text-sm">
                <span className="font-bold">{fmtDate(p.start, lang)} {p.start.slice(0, 4)} → {fmtDate(p.end, lang)}{p.endAuto ? '*' : ''}</span>
                <span className="flex items-center gap-3 text-xs text-muted">
                  {cycleLen && <span>{t('daysUnit', { n: cycleLen })}</span>}
                  <button type="button" aria-label="delete" className="text-rose" onClick={async () => {
                    if (await confirmDialog(t('removePeriodConfirm'))) store.removePeriod(p.start);
                  }}>✕</button>
                </span>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title={t('backup')}>
        <div className="space-y-2">
          <button type="button" className="btn-soft w-full" onClick={() => downloadText(`petal-backup-${today}.json`, exportJSON(state))}>⬇️ {t('exportJson')}</button>
          <button type="button" className="btn-soft w-full" onClick={async () => {
            const ok = await copyText(exportJSON(state));
            if (ok) { haptic.success(); await alertDialog(t('copied')); }
          }}>📋 {t('copyJson')}</button>
          <button type="button" className="btn-soft w-full" onClick={() => fileRef.current?.click()}>⬆️ {t('importJson')}</button>
          <button type="button" className="btn-ghost w-full text-sm" onClick={() => setPasteOpen(true)}>{t('pasteJson')}</button>
          <input ref={fileRef} type="file" accept="application/json,.json,text/plain" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) restore(importJSON(await f.text()));
            e.target.value = '';
          }} />
        </div>
        <div className="mt-4 rounded-2xl bg-bg p-3">
          <div className="text-sm font-bold">☁️ {t('cloudBackup')}</div>
          <div className="text-xs text-muted">{cloudAvailable() ? t('cloudOn') : t('cloudOff')}</div>
          {cloudAvailable() && (
            <button type="button" className="btn-ghost mt-1 !px-0 !py-1 text-sm" onClick={async () => {
              const c = await loadCloud();
              if (!c) { await alertDialog(t('cloudEmpty')); return; }
              if (await confirmDialog(`${t('cloudRestore')}?`)) { store.replace({ ...c, onboarded: true }); await alertDialog(t('cloudRestored')); }
            }}>{t('cloudRestore')}</button>
          )}
        </div>
      </Section>

      <Section title={t('dangerZone')}>
        <div className="space-y-2">
          <button type="button" className="btn-soft w-full" onClick={() => store.restartOnboarding()}>{t('redoOnboarding')}</button>
          <button type="button" className="btn-ghost w-full" onClick={async () => {
            if (await confirmDialog(t('resetAllConfirm'))) { haptic.warn(); await store.resetAll(); }
          }}>🗑 {t('resetAll')}</button>
        </div>
      </Section>

      <p className="px-2 text-center text-[11px] text-muted">{L(KB.disclaimer, lang)}<br />Petal · {t('tagline')} 🌸</p>

      <Sheet open={pasteOpen} onClose={() => setPasteOpen(false)} title={t('pasteJson')}
        footer={<button type="button" className="btn-primary w-full" disabled={!pasteText.trim()} onClick={() => {
          setPasteOpen(false); restore(importJSON(pasteText)); setPasteText('');
        }}>{t('importJson')}</button>}>
        <textarea className="input min-h-[200px] font-mono text-xs" value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder='{"app":"petal", ...}' />
      </Sheet>
    </div>
  );
}
