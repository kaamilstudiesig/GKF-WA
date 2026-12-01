import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, BellRing, MessageCircle, MousePointerClick, Repeat, Sparkles } from 'lucide-react';

const STEPS = [
  { icon: MousePointerClick, t: 'A lead arrives', d: 'From your Meta ads, Instagram, your website, a portal or a QR code.', demo: ['Ad: Spring launch', 'Website form', 'Instagram DM', 'Portal enquiry'] },
  { icon: MessageCircle, t: 'Dartit replies in seconds', d: 'On WhatsApp, day or night, in the lead’s own language.', demo: ['Hi Sam! Yes, still available.', 'Hola Ana, ¿para cuándo?', 'Replied in 4 seconds'] },
  { icon: Sparkles, t: 'It qualifies', d: 'Need, budget and timing. Every lead gets a status: hot, qualified or cold.', demo: ['Need: 2 bed to live in', 'Budget: $350k', 'Timing: 3 months', 'Status: HOT'] },
  { icon: BellRing, t: 'Sales gets the brief', d: 'The right salesperson gets an alert on their own WhatsApp, with a short brief. A timer starts.', demo: ['Hot lead for Maya', 'Picked up in 2m 10s'] },
  { icon: BadgeCheck, t: 'Your team closes', d: 'One tap to mark visit booked, visited, sold (with amount) or lost (with reason).', demo: ['Visit booked', 'Visited', 'Sold · $348,000'] },
  { icon: Repeat, t: 'Meta learns who buys', d: 'Dartit tells Meta which ad leads became buyers, so your ads find more of them.', demo: ['Sale sent to Meta', 'Campaign learns from real buyers'] },
];

export default function LoopSteps() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);
  const S = STEPS[active];
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <ol className="relative">
        <div className="absolute top-2 bottom-2 left-[21px] w-0.5 bg-line" aria-hidden="true" />
        <motion.div className="absolute top-2 left-[21px] w-0.5 origin-top bg-primary" aria-hidden="true"
          animate={{ height: `${(active / (STEPS.length - 1)) * 96}%` }} transition={{ type: 'spring', stiffness: 120, damping: 24 }} />
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const on = i === active;
          return (
            <li key={i} data-i={i} ref={(el) => { refs.current[i] = el; }} className="relative flex gap-5 py-6 lg:py-10">
              <button type="button" onClick={() => refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 transition ${i <= active ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-muted'}`}
                aria-label={`Step ${i + 1}: ${s.t}`}>
                <Icon size={20} />
              </button>
              <div className={`transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-45'}`}>
                <p className="text-xs font-bold tracking-widest text-primary uppercase">Step {String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-1 text-xl font-bold sm:text-2xl">{s.t}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed">{s.d}</p>
                {/* Mobile: show the demo inline */}
                <div className="mt-4 flex flex-wrap gap-2 lg:hidden">{s.demo.map((d) => <span key={d} className="pill">{d}</span>)}</div>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="hidden lg:block">
        <div className="sticky top-28">
          <div className="card dot-grid relative overflow-hidden p-8">
            <p className="text-xs font-bold tracking-widest text-muted uppercase">Live view</p>
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.3 }}>
                <div className="mt-6 flex items-center gap-3">
                  <span className="icon-box"><S.icon size={22} /></span>
                  <p className="text-2xl font-bold text-ink">{S.t}</p>
                </div>
                <ul className="mt-8 space-y-3">
                  {S.demo.map((d, j) => (
                    <motion.li key={d} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + j * 0.12 }}
                      className="flex items-center justify-between rounded-2xl border-2 border-line bg-surface px-4 py-3.5 text-[15px] text-ink">
                      {d}
                      {d.includes('HOT') ? <span className="tag-hot">Hot</span> : <span className="h-2 w-2 rounded-full bg-primary" />}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
            <div className="mt-8 flex gap-1.5">
              {STEPS.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition ${i <= active ? 'bg-primary' : 'bg-line'}`} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
