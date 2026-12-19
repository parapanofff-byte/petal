import { useEffect, useMemo } from 'react';
import { bindBackButton, haptic } from '../lib/telegram.js';
import { addDays, parseISO, toISO } from '../lib/cycleEngine.js';
import { monthName } from '../lib/i18n.js';

/** Bottom sheet with Telegram BackButton support. */
export function Sheet({ open, onClose, title, children, footer }) {
  useEffect(() => bindBackButton(open, onClose), [open, onClose]);
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <button aria-label="close" className="absolute inset-0 bg-ink/30 animate-fade" onClick={onClose} />
      <div className="relative max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-card animate-rise safe-bottom">
        <div className="sticky top-0 z-10 bg-card/95 backdrop-blur px-5 pt-3 pb-2">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
          {title && <h2 className="h-display text-xl">{title}</h2>}
        </div>
        <div className="px-5 pb-4">{children}</div>
        {footer && <div className="sticky bottom-0 bg-card px-5 pt-2 pb-1">{footer}</div>}
      </div>
    </div>
  );
}

export function Section({ title, right, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || right) && (
        <div className="mb-3 flex items-center justify-between">
          {title && <h3 className="label">{title}</h3>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub, accent }) {
  return (
    <div className="rounded-2xl bg-bg p-3">
      <div className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</div>
      <div className={`mt-0.5 text-lg font-extrabold ${accent || ''}`}>{value}</div>
      {sub && <div className="text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function Pill({ on, onClick, children, disabled }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => { haptic.select(); onClick?.(); }}
      className={`pill ${on ? 'pill-on' : 'bg-card'} ${disabled ? 'opacity-40' : ''}`}
    >
      {children}
    </button>
  );
}

export function Segmented({ value, options, onChange }) {
  return (
    <div className="flex rounded-full bg-bg p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => { haptic.select(); onChange(o.value); }}
          className={`flex-1 rounded-full px-3 py-2 text-sm font-bold transition ${value === o.value ? 'bg-card shadow-soft text-ink' : 'text-muted'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ value, min, max, onChange, format }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" className="btn-soft h-10 w-10 !p-0 text-xl" disabled={value <= min}
        onClick={() => { haptic.select(); onChange(value - 1); }}>−</button>
      <div className="min-w-[72px] text-center text-lg font-extrabold">{format ? format(value) : value}</div>
      <button type="button" className="btn-soft h-10 w-10 !p-0 text-xl" disabled={value >= max}
        onClick={() => { haptic.select(); onChange(value + 1); }}>+</button>
    </div>
  );
}

export function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => { haptic.select(); onChange(!checked); }}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? 'bg-rose' : 'bg-line'}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-6' : 'left-1'}`} />
    </button>
  );
}

/**
 * Month grid used by the calendar and onboarding.
 * renderDay(iso) → { className, dot, ring, label } ; onSelect(iso)
 */
export function MonthGrid({ year, month, weekStart = 1, weekdays, renderDay, onSelect }) {
  const cells = useMemo(() => {
    const first = toISO(Date.UTC(year, month, 1));
    const dow = new Date(parseISO(first)).getUTCDay(); // 0 = Sun
    const lead = (dow - weekStart + 7) % 7;
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const out = Array(lead).fill(null);
    for (let d = 0; d < daysInMonth; d++) out.push(addDays(first, d));
    while (out.length % 7) out.push(null);
    return out;
  }, [year, month, weekStart]);

  const wd = weekStart === 1 ? weekdays : [weekdays[6], ...weekdays.slice(0, 6)];

  return (
    <div>
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-bold text-muted">
        {wd.map((w) => <div key={w} className="py-1">{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((iso, i) => {
          if (!iso) return <div key={`b${i}`} />;
          const r = renderDay(iso) || {};
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect?.(iso)}
              className="relative flex h-11 items-center justify-center"
            >
              {r.band && <span className={`absolute inset-y-1 ${r.bandClass || 'inset-x-0'} ${r.band}`} />}
              <span className={`relative z-[1] flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${r.className || ''}`}>
                {Number(iso.slice(8))}
              </span>
              {r.dot && <span className={`absolute bottom-0.5 z-[1] h-1.5 w-1.5 rounded-full ${r.dot}`} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MonthHeader({ year, month, lang, onPrev, onNext, canNext = true, canPrev = true }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <button type="button" className="btn-soft h-9 w-9 !p-0" disabled={!canPrev} onClick={() => { haptic.select(); onPrev(); }} aria-label="previous month">‹</button>
      <div className="h-display text-lg">{monthName(month, lang)} {year}</div>
      <button type="button" className="btn-soft h-9 w-9 !p-0" disabled={!canNext} onClick={() => { haptic.select(); onNext(); }} aria-label="next month">›</button>
    </div>
  );
}

export function shiftMonth({ year, month }, delta) {
  const m = month + delta;
  return { year: year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 };
}
