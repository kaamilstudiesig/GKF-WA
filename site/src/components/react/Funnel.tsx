import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'motion/react';

const STAGES = [
  { t: 'All leads', d: 'Every message gets a reply in seconds, day and night.', n: 1000 },
  { t: 'Engaged', d: 'Prices, timings, location, photos and tours, answered in chat.', n: 640 },
  { t: 'Qualified', d: 'Need, budget and timing checked.', n: 310 },
  { t: 'Sales-ready', d: 'Hot leads only, sent to your team with a brief.', n: 120 },
];

function Count({ to, run }: { to: number; run: boolean }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    const c = animate(0, to, { duration: 1.4, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [run, to]);
  return <>{v.toLocaleString('en-US')}</>;
}

export default function Funnel() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div ref={ref} className="grid gap-3">
      {STAGES.map((s, i) => {
        const w = [100, 86, 72, 58][i];
        return (
          <div key={s.t} className="grid items-center gap-3 sm:grid-cols-[1fr_220px]" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <div className="flex justify-center">
              <motion.div
                className={`relative flex h-16 items-center justify-between overflow-hidden rounded-2xl px-5 sm:h-[72px] ${i === 3 ? 'bg-primary text-on-primary' : 'border-2 border-line bg-surface text-ink'}`}
                initial={{ width: '30%', opacity: 0 }}
                animate={inView ? { width: `${w}%`, opacity: 1 } : {}}
                transition={{ delay: i * 0.15, type: 'spring', stiffness: 90, damping: 18 }}
                style={{ scale: hover === i ? 1.015 : 1 }}
              >
                <span className="whitespace-nowrap text-[15px] font-bold sm:text-lg">{s.t}</span>
                <span className="text-xl font-black tabular-nums sm:text-2xl"><Count to={s.n} run={inView} /></span>
              </motion.div>
            </div>
            <p className={`text-sm leading-snug transition sm:text-[15px] ${hover === null || hover === i ? 'text-text' : 'text-muted/60'}`}>{s.d}</p>
          </div>
        );
      })}
      <p className="sample-note mt-2 text-center sm:text-left">Illustration with sample numbers.</p>
    </div>
  );
}
