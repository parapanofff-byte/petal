import { useStore } from '../lib/store.jsx';
import { normalizePeriods, infoFor } from '../lib/cycleEngine.js';
import { L, fmtLong } from '../lib/i18n.js';
import { confirmDialog, haptic } from '../lib/telegram.js';
import KB from '../data/cycleKnowledgeBase.json';
import { Pill, Sheet } from './ui.jsx';
import SymptomInsights from './SymptomInsights.jsx';

const CATEGORY_ORDER = ['physical', 'energy', 'mood'];

export default function SymptomModal({ date, onClose }) {
  const store = useStore();
  const { state, analysis, today, t, lang } = store;
  if (!date) return null;

  const isFuture = date > today;
  const log = state.logs[date] || { symptoms: [], note: '' };
  const periods = normalizePeriods(state.periods, analysis.stats.avgPeriod);
  const period = periods.find((p) => date >= p.start && date <= p.end);
  const info = infoFor(analysis, date);

  const tips = log.symptoms
    .filter((id) => KB.symptoms[id]?.partnerTips?.length)
    .map((id) => ({ id, s: KB.symptoms[id] }));

  return (
    <Sheet
      open={!!date}
      onClose={onClose}
      title={fmtLong(date, lang)}
      footer={<button type="button" className="btn-primary w-full" onClick={() => { haptic.success(); onClose(); }}>{t('done')}</button>}
    >
      {info && (
        <div className="mb-4 text-xs font-bold text-muted">
          {KB.phases[info.phase].emoji} {L(KB.phases[info.phase].name, lang)} · {t('cycleDayN', { n: info.cycleDay })}
        </div>
      )}

      {/* ── Period ── */}
      {!isFuture && (
        <div className="mb-5 rounded-3xl bg-blush/60 p-4">
          <div className="label mb-2">🩸 {t('periodSection')}</div>
          {!period && (
            <button type="button" className="btn-primary w-full" onClick={() => { haptic.success(); store.logPeriodStart(date); }}>
              {t('periodStartedThisDay')}
            </button>
          )}
          {period && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs font-bold text-muted">
                  {t('start')}
                  <input type="date" className="input mt-1 !py-2" value={period.start} max={period.end}
                    onChange={(e) => e.target.value && store.setPeriodStart(period.start, e.target.value)} />
                </label>
                <label className="text-xs font-bold text-muted">
                  {t('end')}
                  <input type="date" className="input mt-1 !py-2" value={period.end} min={period.start}
                    onChange={(e) => e.target.value && store.setPeriodEnd(period.start, e.target.value)} />
                </label>
              </div>
              {date !== period.end && (
                <button type="button" className="btn-soft w-full !bg-card" onClick={() => { haptic.tap(); store.setPeriodEnd(period.start, date); }}>
                  {t('periodEndedThisDay')}
                </button>
              )}
              <button type="button" className="btn-ghost w-full !py-2 text-sm" onClick={async () => {
                if (await confirmDialog(t('removePeriodConfirm'))) { haptic.warn(); store.removePeriod(period.start); }
              }}>
                {t('removePeriod')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Symptoms ── */}
      {isFuture && <p className="mb-4 rounded-2xl bg-bg p-3 text-sm text-muted">{t('futureNoLog')}</p>}
      {CATEGORY_ORDER.map((cat) => (
        <div key={cat} className="mb-4">
          <div className="label mb-2">{L(KB.categories[cat], lang)}</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(KB.symptoms).filter(([, s]) => s.category === cat).map(([id, s]) => (
              <Pill key={id} on={log.symptoms.includes(id)} disabled={isFuture} onClick={() => store.toggleSymptom(date, id)}>
                <span>{s.emoji}</span>{L(s.label, lang)}
              </Pill>
            ))}
          </div>
        </div>
      ))}

      {!isFuture && (
        <div className="mb-4">
          <div className="label mb-2">{t('notes')}</div>
          <textarea
            className="input min-h-[72px] resize-none"
            placeholder={t('notesPlaceholder')}
            value={log.note}
            onChange={(e) => store.setNote(date, e.target.value)}
          />
        </div>
      )}

      {log.symptoms.length > 0 && (
        <div className="mb-4 rounded-3xl bg-gradient-to-br from-blush/70 to-lav/70 p-4">
          <div className="h-display mb-3 text-lg">{L(KB.insightsTitle, lang)}</div>
          <SymptomInsights symptoms={log.symptoms} phase={info?.phase || 'follicular'} lang={lang} date={date} />
        </div>
      )}

      {tips.length > 0 && (
        <details className="mb-2 rounded-3xl bg-bg p-4">
          <summary className="label cursor-pointer">💌 {t('tipsForHim')}</summary>
          <ul className="mt-2 space-y-1.5 text-sm">
            {tips.flatMap(({ id, s }) => s.partnerTips.map((tip, i) => (
              <li key={`${id}${i}`}>{s.emoji} {L(tip, lang)}</li>
            )))}
          </ul>
        </details>
      )}
    </Sheet>
  );
}
