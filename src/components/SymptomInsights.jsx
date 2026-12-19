import { L } from '../lib/i18n.js';
import KB from '../data/cycleKnowledgeBase.json';

/** Phase-aware "why" text for a symptom (falls back to the general explanation). */
export function whyFor(id, phase, lang) {
  const s = KB.symptoms[id];
  if (!s) return '';
  return L(s.whyByPhase?.[phase] || s.why, lang);
}

/** Stable "uplift" line per day, so it doesn't change on every render. */
function upliftFor(date) {
  const n = Number(String(date).replace(/-/g, '')) || 0;
  return KB.uplift[n % KB.uplift.length];
}

/**
 * Cards explaining why she feels each logged symptom, with self-care ideas.
 * @param {{symptoms:string[], phase:string, lang:string, date:string, compact?:boolean}} props
 */
export default function SymptomInsights({ symptoms, phase, lang, date, compact = false }) {
  const list = symptoms.filter((id) => KB.symptoms[id]?.why);
  if (!list.length) return null;
  return (
    <div className="space-y-2.5">
      {list.map((id) => {
        const s = KB.symptoms[id];
        return (
          <div key={id} className="rounded-3xl bg-card/80 p-4 animate-pop">
            <div className="flex items-center gap-2 font-extrabold">
              <span className="text-xl">{s.emoji}</span>{L(s.label, lang)}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/85">{whyFor(id, phase, lang)}</p>
            {!compact && s.selfCare?.length > 0 && (
              <ul className="mt-2 space-y-1 text-sm">
                {s.selfCare.map((c, i) => <li key={i} className="flex gap-2"><span className="text-rose">♥</span>{L(c, lang)}</li>)}
              </ul>
            )}
            {!compact && s.doctorHint && <p className="mt-2 text-[11px] text-muted">ℹ️ {L(s.doctorHint, lang)}</p>}
          </div>
        );
      })}
      <p className="px-1 pt-1 text-center text-sm font-semibold italic text-ink/70">🌸 {L(upliftFor(date), lang)}</p>
    </div>
  );
}
