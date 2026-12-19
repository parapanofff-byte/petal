import { useStore } from '../lib/store.jsx';
import { diffDays } from '../lib/cycleEngine.js';

const PHASE_COLOR = {
  menstrual: 'rgb(var(--rose))',
  follicular: 'rgb(var(--sage))',
  ovulation: 'rgb(var(--lavdeep))',
  luteal: 'rgb(var(--peach))',
};

/** Polar → cartesian for an SVG arc. */
function arc(cx, cy, r, a0, a1) {
  const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}

/**
 * The big ring: each phase is drawn as an arc across the current cycle, with a
 * marker at today. The centre shows the countdown / period day / late status.
 */
export default function HeroCircle() {
  const { analysis: a, t } = useStore();
  const size = 260;
  const c = size / 2;
  const r = 112;

  let top = t('noData');
  let big = '🌸';
  let sub = t('noDataSub');
  let tone = 'text-ink';

  const segments = [];
  let marker = null;

  if (a.hasData) {
    const s = a.status;
    if (s.kind === 'period') {
      top = t('periodDay'); big = t('dayN', { n: s.day }); sub = t('cycleDayN', { n: a.cycleDay }); tone = 'text-rose';
    } else if (s.kind === 'late') {
      top = t('late'); big = t('lateBy', { n: s.days }); sub = t('cycleDayN', { n: a.cycleDay }); tone = 'text-rose';
    } else if (s.kind === 'dueToday') {
      top = t('dueToday'); big = t('today'); sub = t('cycleDayN', { n: a.cycleDay }); tone = 'text-rose';
    } else if (s.kind === 'ovulation') {
      top = t('ovulationWindow'); big = t('periodIn', { n: s.days }); sub = t('fertility')[a.todayInfo?.fertility || 'high']; tone = 'text-lavdeep';
    } else {
      top = t('periodLabel'); big = t('periodIn', { n: s.days }); sub = t('cycleDayN', { n: a.cycleDay });
    }

    // ring geometry for the current cycle
    const cyc = a.cycles.find((x) => x.current);
    if (cyc) {
      const total = Math.max(diffDays(a.nextStart, cyc.start), 1);
      const start = -Math.PI / 2;
      const ang = (day) => start + (Math.min(Math.max(day, 0), total) / total) * Math.PI * 2;
      const perEnd = diffDays(cyc.end, cyc.start) + 1;
      const ov = diffDays(a.ovulation, cyc.start);
      const pieces = [
        ['menstrual', 0, perEnd],
        ['follicular', perEnd, Math.max(perEnd, ov - 1)],
        ['ovulation', Math.max(perEnd, ov - 1), Math.max(perEnd, ov + 3)],
        ['luteal', Math.max(perEnd, ov + 3), total],
      ];
      const gap = 0.035;
      for (const [ph, d0, d1] of pieces) {
        if (d1 - d0 <= 0) continue;
        segments.push({ ph, d: arc(c, c, r, ang(d0) + gap, ang(d1) - gap) });
      }
      const todayIdx = Math.min(a.cycleDay - 1 + 0.5, total);
      const ma = ang(todayIdx);
      marker = [c + r * Math.cos(ma), c + r * Math.sin(ma)];
    }
  }

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
        <circle cx={c} cy={c} r={r} fill="none" stroke="rgb(var(--line))" strokeWidth="14" />
        {segments.map((s) => (
          <path key={s.ph} d={s.d} fill="none" stroke={PHASE_COLOR[s.ph]} strokeWidth="14" strokeLinecap="round" />
        ))}
        {marker && (
          <g>
            <circle cx={marker[0]} cy={marker[1]} r="12" fill="rgb(var(--card))" />
            <circle cx={marker[0]} cy={marker[1]} r="7" fill="rgb(var(--ink))" />
          </g>
        )}
      </svg>
      <div className="absolute inset-[34px] flex flex-col items-center justify-center rounded-full bg-gradient-to-b from-blush/70 to-lav/60 text-center">
        <div className="text-sm font-bold text-muted">{top}</div>
        <div className={`h-display px-4 text-[32px] leading-tight ${tone}`}>{big}</div>
        <div className="mt-1 px-6 text-xs font-semibold text-muted">{sub}</div>
      </div>
    </div>
  );
}
