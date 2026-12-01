import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

const QA = [
  { q: 'Which ad made us money this week?', a: '“Spring launch · video” brought 6 sales and $41,000 from $3,200 of spend. Move budget from the testimonial reel: it brought 310 leads but only 1 sale.', bars: [82, 31, 67, 10] },
  { q: 'Who on the team is slowest to pick up?', a: 'Median pick-up time is 2m 40s. Leo is at 11 minutes and missed 4 hot leads this week. Consider turning his “Taking leads” off on weekends.', bars: [30, 42, 95, 38] },
  { q: 'Why are we losing leads?', a: 'Top lost reasons this month: price (38%), chose a competitor (21%), no reply after visit (17%). 9 leads went quiet after a site visit: follow up today.', bars: [76, 42, 34, 18] },
];

export default function Analyser() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  useEffect(() => {
    const full = QA[i].a;
    if (reduce) { setTyped(full); return; }
    setTyped('');
    let n = 0;
    const t = setInterval(() => { n += 3; setTyped(full.slice(0, n)); if (n >= full.length) clearInterval(t); }, 18);
    return () => clearInterval(t);
  }, [i, reduce]);
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap gap-2">
        {QA.map((x, j) => (
          <button key={x.q} type="button" onClick={() => setI(j)}
            className={`rounded-full border-2 px-3.5 py-2 text-left text-[13.5px] font-semibold transition ${i === j ? 'border-primary bg-primary-tint text-primary' : 'border-line text-text hover:border-primary/60'}`}>
            {x.q}
          </button>
        ))}
      </div>
      <div className="mt-5 rounded-2xl bg-surface-2 p-5">
        <p className="flex items-center gap-2 text-xs font-bold tracking-widest text-primary uppercase"><Sparkles size={14} /> The Analyser</p>
        <p className="mt-3 min-h-[96px] text-[15.5px] leading-relaxed text-ink">{typed}<span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-primary" /></p>
        <div className="mt-4 flex h-16 items-end gap-2">
          {QA[i].bars.map((b, j) => (
            <motion.div key={`${i}-${j}`} className="flex-1 rounded-t-lg" style={{ background: j === 0 || (i === 1 && j !== 2) ? 'var(--primary)' : j === 2 && i === 1 ? 'var(--accent)' : 'var(--line)' }}
              initial={{ height: 0 }} animate={{ height: `${b}%` }} transition={{ delay: 0.1 * j, type: 'spring', stiffness: 120, damping: 18 }} />
          ))}
        </div>
      </div>
      <p className="sample-note mt-3">Sample answers on sample data.</p>
    </div>
  );
}
