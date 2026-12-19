import { useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { infoFor } from '../lib/cycleEngine.js';
import { MonthGrid, MonthHeader, Section, shiftMonth } from './ui.jsx';
import { dayStyle } from './Dashboard.jsx';
import { fmtDate } from '../lib/i18n.js';
import { L } from '../lib/i18n.js';
import KB from '../data/cycleKnowledgeBase.json';

function Legend() {
  const { t } = useStore();
  const items = [
    ['bg-rose', t('legendPeriod')],
    ['border-2 border-dashed border-rose', t('legendPredicted')],
    ['bg-lav', t('legendFertile')],
    ['bg-lavdeep', t('legendOvulation')],
  ];
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-muted">
      {items.map(([cls, label]) => (
        <span key={label} className="flex items-center gap-1.5"><span className={`h-3.5 w-3.5 rounded-full ${cls}`} />{label}</span>
      ))}
      <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-lavdeep" />✍️</span>
    </div>
  );
}

export default function CalendarView({ onOpenDay }) {
  const { analysis, today, t, lang, state } = useStore();
  const [ym, setYm] = useState({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 });
  const [selected, setSelected] = useState(today);
  const sel = infoFor(analysis, selected);

  return (
    <div className="space-y-4 pb-4">
      <h1 className="h-display px-1 pt-2 text-2xl">{t('navCalendar')}</h1>
      <Section>
        <MonthHeader
          {...ym}
          lang={lang}
          onPrev={() => setYm((v) => shiftMonth(v, -1))}
          onNext={() => setYm((v) => shiftMonth(v, 1))}
        />
        <MonthGrid
          {...ym}
          weekStart={lang === 'ru' ? 1 : 0}
          weekdays={t('weekdaysShort')}
          onSelect={(d) => { setSelected(d); onOpenDay(d); }}
          renderDay={(d) => {
            const st = dayStyle(infoFor(analysis, d));
            const ring = d === today ? ' ring-2 ring-ink ring-offset-1 ring-offset-card' : '';
            const selRing = d === selected && d !== today ? ' outline outline-2 outline-rose/40' : '';
            const future = d > today && !st.className ? ' text-muted' : '';
            return {
              className: `${st.className || ''}${ring}${selRing}${future}`,
              dot: state.logs[d]?.symptoms?.length ? 'bg-lavdeep' : null,
            };
          }}
        />
        <div className="mt-4"><Legend /></div>
      </Section>

      {sel && (
        <Section title={fmtDate(selected, lang)}>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{KB.phases[sel.phase].emoji}</span>
            <div>
              <div className="font-extrabold">{L(KB.phases[sel.phase].name, lang)}</div>
              <div className="text-xs font-semibold text-muted">
                {t('cycleDayN', { n: sel.cycleDay })} · {t('fertility')[sel.fertility]}
              </div>
            </div>
          </div>
        </Section>
      )}
    </div>
  );
}
