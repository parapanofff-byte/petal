import { useMemo, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { diffDays, isValidISO, PHASES } from '../lib/cycleEngine.js';
import { L, fmtDate } from '../lib/i18n.js';
import { haptic } from '../lib/telegram.js';
import KB from '../data/cycleKnowledgeBase.json';
import { MonthGrid, MonthHeader, Pill, Segmented, Stepper, shiftMonth } from './ui.jsx';

/** Accepts 2026-11-20, 20.11.2026, 20/11/2026, 2026/11/20 */
export function parseDateList(text, today) {
  const out = new Set();
  for (const raw of String(text).split(/[\s,;]+/)) {
    const s = raw.trim();
    if (!s) continue;
    let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s);
    let iso = null;
    if (m) iso = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);
    if (m) iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    if (iso && isValidISO(iso) && iso <= today) out.add(iso);
  }
  return [...out];
}

function Dots({ step, total }) {
  return (
    <div className="flex justify-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-rose' : 'w-1.5 bg-line'}`} />
      ))}
    </div>
  );
}

export default function Onboarding() {
  const store = useStore();
  const { state, today, t, lang } = store;
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(() => new Set(state.periods.map((p) => p.start)));
  const [paste, setPaste] = useState('');
  const [ym, setYm] = useState({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 });
  const [periodLen, setPeriodLen] = useState(state.settings.periodLength || 5);
  const TOTAL = 5;

  const sorted = useMemo(() => [...selected].sort(), [selected]);
  const tooClose = sorted.some((d, i) => i > 0 && diffDays(d, sorted[i - 1]) < 15);
  const minYm = shiftMonth({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 }, -36);
  const atMin = ym.year * 12 + ym.month <= minYm.year * 12 + minYm.month;
  const atMax = `${ym.year}-${String(ym.month + 1).padStart(2, '0')}` >= today.slice(0, 7);

  const go = (n) => { haptic.tap(); setStep(n); window.scrollTo(0, 0); };

  const toggleDate = (d) => {
    if (d > today) return;
    haptic.select();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(d)) next.delete(d); else next.add(d);
      return next;
    });
  };

  const saveHistory = () => {
    store.setSettings({ periodLength: periodLen });
    // keep any existing period whose start is still selected (preserves edited ends)
    const keep = state.periods.filter((p) => selected.has(p.start));
    const keepSet = new Set(keep.map((p) => p.start));
    store.setPeriods(keep);
    store.addPeriodStarts(sorted.filter((d) => !keepSet.has(d)), periodLen);
    go(3);
  };

  const finish = () => {
    haptic.success();
    store.completeOnboarding();
  };

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col px-4 pb-6 pt-6">
      <Dots step={step} total={TOTAL} />

      {step === 0 && (
        <div className="flex flex-1 flex-col animate-pop">
          <div className="mt-8 text-center">
            <div className="text-7xl">🌸</div>
            <h1 className="h-display mt-4 text-3xl">{t('obWelcome')}</h1>
            <p className="mt-2 text-muted">{t('obWelcomeSub')}</p>
          </div>
          <div className="card mt-6">
            <div className="label mb-2">{t('obChooseLang')}</div>
            <Segmented value={lang} onChange={(v) => store.setSettings({ lang: v })}
              options={[{ value: 'en', label: 'English' }, { value: 'ru', label: 'Русский' }]} />
          </div>
          <h2 className="h-display mb-3 mt-6 px-1 text-xl">{t('roleQ')}</h2>
          <div className="space-y-3">
            <button type="button" className="card flex w-full items-center gap-3 text-left transition active:scale-[.98]"
              onClick={() => { store.setRole('her'); go(1); }}>
              <span className="text-3xl">🌙</span>
              <span><span className="block font-extrabold">{t('roleHer')}</span><span className="block text-sm text-muted">{t('roleHerSub')}</span></span>
            </button>
            <button type="button" className="card flex w-full items-center gap-3 text-left transition active:scale-[.98]"
              onClick={() => { haptic.success(); store.setRole('partner'); store.completeOnboarding(); }}>
              <span className="text-3xl">💙</span>
              <span><span className="block font-extrabold">{t('rolePartner')}</span><span className="block text-sm text-muted">{t('rolePartnerSub')}</span></span>
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-1 flex-col animate-pop">
          <div className="card mt-6">
            <div className="label mb-2">{t('obNameQ')}</div>
            <input className="input" value={state.settings.name} maxLength={30}
              onChange={(e) => store.setSettings({ name: e.target.value })} />
          </div>
          <h1 className="h-display mt-6 text-2xl">{t('obModeQ')}</h1>
          <div className="mt-4 space-y-3">
            <button type="button" className="card w-full border-2 border-rose text-left">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🌙</span>
                <div><div className="font-extrabold">{t('modeTrack')}</div><div className="text-sm text-muted">{t('modeTrackSub')}</div></div>
              </div>
            </button>
            {[['🍼', t('modeTtc')], ['🤰', t('modePreg')]].map(([e, label]) => (
              <div key={label} className="card flex w-full items-center gap-3 opacity-50">
                <span className="text-3xl">{e}</span>
                <div className="flex-1 font-extrabold">{label}</div>
                <span className="rounded-full bg-lav px-2.5 py-1 text-xs font-bold">{t('comingSoon')}</span>
              </div>
            ))}
          </div>
          <div className="mt-auto flex gap-2 pt-6">
            <button type="button" className="btn-soft" onClick={() => go(0)}>{t('back')}</button>
            <button type="button" className="btn-primary flex-1" onClick={() => { store.setSettings({ mode: 'track' }); go(2); }}>{t('next')}</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-1 flex-col animate-pop">
          <h1 className="h-display mt-6 text-2xl">{t('obHistoryQ')}</h1>
          <p className="mt-1 text-sm text-muted">{t('obHistorySub')}</p>

          <div className="card mt-4">
            <MonthHeader {...ym} lang={lang} canPrev={!atMin} canNext={!atMax}
              onPrev={() => setYm((v) => shiftMonth(v, -1))} onNext={() => setYm((v) => shiftMonth(v, 1))} />
            <MonthGrid {...ym} weekStart={lang === 'ru' ? 1 : 0} weekdays={t('weekdaysShort')} onSelect={toggleDate}
              renderDay={(d) => ({
                className: selected.has(d) ? 'bg-rose text-white' : d > today ? 'text-line' : d === today ? 'ring-2 ring-ink' : '',
              })} />
            <div className="mt-3 text-center text-sm font-bold text-rose">{t('obSelected', { n: selected.size })}</div>
          </div>

          {sorted.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {sorted.slice().reverse().map((d) => (
                <button key={d} type="button" onClick={() => toggleDate(d)} className="rounded-full bg-blush px-2.5 py-1 text-xs font-bold">
                  {fmtDate(d, lang)} {d.slice(0, 4)} ✕
                </button>
              ))}
            </div>
          )}
          {tooClose && <p className="mt-2 rounded-2xl bg-peach/70 p-3 text-xs font-semibold">⚠️ {t('obTooClose')}</p>}

          <details className="card mt-3">
            <summary className="cursor-pointer text-sm font-bold">{t('obPasteDates')}</summary>
            <textarea className="input mt-3 min-h-[96px] font-mono text-sm" placeholder={t('obPastePlaceholder')}
              value={paste} onChange={(e) => setPaste(e.target.value)} />
            <button type="button" className="btn-soft mt-2 w-full" onClick={() => {
              const list = parseDateList(paste, today);
              setSelected((prev) => new Set([...prev, ...list]));
              setPaste('');
              haptic.success();
            }}>{t('obAddDates')}</button>
          </details>

          <div className="card mt-3 flex items-center justify-between">
            <div className="text-sm font-bold">{t('obTypicalLen')}</div>
            <Stepper value={periodLen} min={2} max={10} onChange={setPeriodLen} format={(n) => t('daysUnit', { n })} />
          </div>

          <div className="mt-auto flex gap-2 pt-6">
            <button type="button" className="btn-soft" onClick={() => go(1)}>{t('back')}</button>
            <button type="button" className="btn-primary flex-1" disabled={!selected.size} onClick={saveHistory}>
              {selected.size ? t('next') : t('obNeedOne')}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-1 flex-col animate-pop">
          <h1 className="h-display mt-6 text-2xl">{t('obSymptomsQ')}</h1>
          <p className="mt-1 text-sm text-muted">{t('obSymptomsSub')}</p>
          <div className="mt-4 space-y-3">
            {PHASES.map((ph) => {
              const list = state.baseline[ph] || [];
              return (
                <div key={ph} className="card">
                  <div className="mb-2 font-extrabold">{KB.phases[ph].emoji} {L(KB.phases[ph].name, lang)}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(KB.symptoms).map(([id, s]) => (
                      <Pill key={id} on={list.includes(id)}
                        onClick={() => store.setBaseline(ph, list.includes(id) ? list.filter((x) => x !== id) : [...list, id])}>
                        {s.emoji} {L(s.label, lang)}
                      </Pill>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-auto flex gap-2 pt-6">
            <button type="button" className="btn-soft" onClick={() => go(2)}>{t('back')}</button>
            <button type="button" className="btn-primary flex-1" onClick={() => go(4)}>{t('next')}</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-1 flex-col animate-pop">
          <div className="mt-16 text-center">
            <div className="text-7xl">💞</div>
            <h1 className="h-display mt-4 text-3xl">{t('obDone')}</h1>
            <p className="mt-2 text-muted">{t('obDoneSub')}</p>
          </div>
          <div className="mt-auto pt-6"><button type="button" className="btn-primary w-full" onClick={finish}>{t('obFinish')}</button></div>
        </div>
      )}
    </div>
  );
}
