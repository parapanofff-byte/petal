import { useStore } from '../lib/store.jsx';
import { addDays, infoFor } from '../lib/cycleEngine.js';
import { L, fmtDate, fmtLong } from '../lib/i18n.js';
import { haptic } from '../lib/telegram.js';
import KB from '../data/cycleKnowledgeBase.json';
import HeroCircle from './HeroCircle.jsx';
import { Section, Stat } from './ui.jsx';
import SymptomInsights from './SymptomInsights.jsx';

export function dayStyle(info) {
  if (!info) return {};
  if (info.isPeriod && !info.periodPredicted) return { className: 'bg-rose text-white' };
  if (info.isPeriod && info.periodPredicted) return { className: 'border-2 border-dashed border-rose text-rose' };
  if (info.isOvulation) return { className: 'bg-lavdeep text-white' };
  if (info.isFertile) return { className: 'bg-lav text-lavdeep' };
  return {};
}

function WeekStrip({ onOpenDay }) {
  const { analysis, today, t, state } = useStore();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 3));
  const wd = t('weekdaysShort');
  return (
    <div className="flex justify-between">
      {days.map((d) => {
        const info = infoFor(analysis, d);
        const st = dayStyle(info);
        const isToday = d === today;
        const dow = (new Date(`${d}T12:00:00`).getDay() + 6) % 7;
        return (
          <button key={d} type="button" onClick={() => onOpenDay(d)} className="flex flex-col items-center gap-1">
            <span className={`text-[11px] font-bold ${isToday ? 'text-rose' : 'text-muted'}`}>{wd[dow]}</span>
            <span className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold ${st.className || 'bg-card'} ${isToday ? 'ring-2 ring-ink ring-offset-2 ring-offset-bg' : ''}`}>
              {Number(d.slice(8))}
            </span>
            <span className={`h-1.5 w-1.5 rounded-full ${state.logs[d]?.symptoms?.length ? 'bg-lavdeep' : 'bg-transparent'}`} />
          </button>
        );
      })}
    </div>
  );
}

export default function Dashboard({ onOpenDay, onNav }) {
  const { state, analysis: a, today, t, lang, logPeriodStart, setPeriodEnd } = useStore();
  const name = state.settings.name;
  const phaseKey = a.hasData ? a.phase : null;
  const phase = phaseKey ? KB.phases[phaseKey] : null;
  const inPeriod = a.hasData && a.status.kind === 'period';
  const baseline = phaseKey ? state.baseline[phaseKey] || [] : [];
  const st = a.stats;

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-end justify-between px-1 pt-2">
        <div>
          <div className="text-sm font-semibold text-muted">{fmtLong(today, lang)}</div>
          <h1 className="h-display text-2xl">{name ? `${lang === 'ru' ? 'Привет' : 'Hi'}, ${name}` : t('appName')} 🌸</h1>
        </div>
      </header>

      <div className="card !px-3 !py-4"><WeekStrip onOpenDay={onOpenDay} /></div>

      <div className="card flex flex-col items-center gap-4 !pt-6">
        <HeroCircle />
        {a.hasData && a.todayInfo && !inPeriod && (
          <div className={`rounded-full px-3 py-1 text-xs font-bold ${a.todayInfo.fertility === 'high' ? 'bg-lav text-lavdeep' : 'bg-bg text-muted'}`}>
            {t('fertility')[a.todayInfo.fertility]}
          </div>
        )}
        <div className="flex w-full flex-col gap-2">
          {inPeriod ? (
            <button type="button" className="btn-primary w-full" onClick={() => { haptic.success(); setPeriodEnd(a.lastPeriod.start, today); }}>
              {t('periodEndedToday')}
            </button>
          ) : (
            <button type="button" className="btn-primary w-full" onClick={() => { haptic.success(); logPeriodStart(today); }}>
              🩸 {t('logPeriodStart')}
            </button>
          )}
          <button type="button" className="btn-soft w-full" onClick={() => onOpenDay(today)}>✍️ {t('logSymptoms')}</button>
        </div>
      </div>

      {a.hasData && a.adjustments.length > 0 && (
        <div className="card !bg-lav/70 animate-pop">
          <div className="text-sm font-bold">🪜 {a.shift !== 0 ? t('adjustedBy', { n: a.shift }) : t('confirmedBySymptoms')}</div>
          <ul className="mt-2 space-y-1 text-sm text-ink/80">
            {a.adjustments.map((adj) => (
              <li key={adj.type}>• {adj.type === 'ovulationConfirmed'
                ? t('adjOvulation', { date: fmtDate(adj.date, lang) })
                : t('adjPms', { date: fmtDate(adj.date, lang) })}</li>
            ))}
          </ul>
        </div>
      )}

      {(state.logs[today]?.symptoms?.length > 0) && (
        <section className="card bg-gradient-to-br from-blush to-lav">
          <div className="mb-3 flex items-center justify-between">
            <div className="h-display text-lg">{L(KB.insightsTitle, lang)}</div>
            <button type="button" className="text-sm font-bold text-rose" onClick={() => onOpenDay(today)}>✍️</button>
          </div>
          <SymptomInsights symptoms={state.logs[today].symptoms} phase={phaseKey || 'follicular'} lang={lang} date={today} compact />
        </section>
      )}

      {phase && (
        <Section title={t('phaseNow')}>
          <div className="flex items-start gap-3">
            <div className="text-4xl">{phase.emoji}</div>
            <div>
              <div className="h-display text-xl">{L(phase.name, lang)}</div>
              <div className="text-xs font-semibold text-muted">{L(phase.days, lang)}</div>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{L(phase.herState, lang)}</p>
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer font-bold text-rose">{t('yourBody')}</summary>
            <p className="mt-2 leading-relaxed text-ink/80">{L(phase.hormones, lang)}</p>
          </details>
          {baseline.length > 0 && (
            <div className="mt-3">
              <div className="label mb-1.5">{t('youUsuallyFeel')}</div>
              <div className="flex flex-wrap gap-1.5">
                {baseline.map((id) => (
                  <span key={id} className="rounded-full bg-blush px-2.5 py-1 text-xs font-bold">
                    {KB.symptoms[id]?.emoji} {L(KB.symptoms[id]?.label, lang)}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="mt-3">
            <div className="label mb-1.5">{t('selfCare')}</div>
            <ul className="space-y-1 text-sm">
              {phase.selfCare.map((s, i) => <li key={i}>• {L(s, lang)}</li>)}
            </ul>
          </div>
          <button type="button" className="btn-lav mt-4 w-full" onClick={() => onNav('partner')}>
            💌 {t('partnerTitle')}: {L(phase.quest.title, lang)}
          </button>
        </Section>
      )}

      {a.hasData && (
        <Section title={t('cycleHealth')}>
          <div className="grid grid-cols-2 gap-2">
            <Stat
              label={t('regularity')}
              value={t(st.regularity)}
              accent={st.regularity === 'regular' ? 'text-emerald-600 dark:text-emerald-400' : st.regularity === 'irregular' ? 'text-amber-600 dark:text-amber-400' : ''}
              sub={st.cycleSd !== null ? t('regularHint', { sd: st.cycleSd }) : t('needMoreCycles')}
            />
            <Stat label={t('nextPeriod')} value={fmtDate(a.nextStart, lang)} />
            <Stat label={t('avgCycle')} value={t('daysUnit', { n: st.avgCycle })}
              sub={st.prevCycle ? `${t('prevCycle')}: ${st.prevCycle}` : null} />
            <Stat label={t('avgPeriod')} value={t('daysUnit', { n: st.avgPeriod })}
              sub={st.prevPeriod ? `${t('prevPeriod')}: ${st.prevPeriod}` : null} />
            <Stat label={t('estOvulation')} value={fmtDate(a.ovulation, lang)} accent="text-lavdeep"
              sub={a.ovulationConfirmed ? `✓ ${t('confirmedBySymptoms')}` : null} />
            <Stat label={t('fertileWindow')} value={`${fmtDate(a.fertileStart, lang)} – ${fmtDate(a.fertileEnd, lang)}`} />
          </div>
          {st.flags.length > 0 && (
            <div className="mt-3 space-y-2">
              {st.flags.map((f) => (
                <div key={f} className="rounded-2xl bg-peach/60 p-3 text-xs font-semibold">ℹ️ {L(KB.healthFlags[f], lang)}</div>
              ))}
            </div>
          )}
          <p className="mt-3 text-[11px] leading-snug text-muted">{L(KB.disclaimer, lang)}</p>
        </Section>
      )}
    </div>
  );
}
