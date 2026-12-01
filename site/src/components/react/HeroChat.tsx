import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, CheckCheck, Flame, Megaphone, Send, UserRound, Zap } from 'lucide-react';

type Msg = { from: 'lead' | 'ai'; text: string; score?: number };
const SCRIPT: Msg[] = [
  { from: 'lead', text: 'Hi, saw your ad for the 2 bed apartments. Still available?', score: 18 },
  { from: 'ai', text: 'Hi Sam! Yes, a few 2 bed units are left at Riverside Towers, from $320k. Are you buying to live in or to invest?', score: 30 },
  { from: 'lead', text: 'To live in. Budget is around 350', score: 58 },
  { from: 'ai', text: 'Good fit. Floors 8 to 12 are in that range, with river views. When are you hoping to move?', score: 62 },
  { from: 'lead', text: 'Within 3 months', score: 81 },
  { from: 'ai', text: 'Would Saturday 11am or Sunday 4pm work for a site visit?', score: 84 },
  { from: 'lead', text: 'Saturday 11 works', score: 96 },
  { from: 'ai', text: 'Booked for Saturday, 11am. Maya from our team will confirm shortly.', score: 96 },
];

const label = (s: number) => (s >= 80 ? 'Hot' : s >= 45 ? 'Qualified' : 'New');

export default function HeroChat() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState<null | 'lead' | 'ai'>(null);
  const [toast, setToast] = useState(false);
  const [visible, setVisible] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // Pause when off screen
  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce) { setShown(SCRIPT.length); setToast(true); return; }
    if (!visible) return;
    let t: ReturnType<typeof setTimeout>;
    if (shown < SCRIPT.length) {
      const next = SCRIPT[shown];
      t = setTimeout(() => {
        setTyping(next.from);
        t = setTimeout(() => { setTyping(null); setShown((n) => n + 1); }, next.from === 'ai' ? 1100 : 900);
      }, shown === 0 ? 700 : 650);
    } else {
      t = setTimeout(() => setToast(true), 500);
      const r = setTimeout(() => { setToast(false); setShown(0); }, 6500);
      return () => { clearTimeout(t); clearTimeout(r); };
    }
    return () => clearTimeout(t);
  }, [shown, visible, reduce]);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [shown, typing, reduce]);

  const score = shown ? SCRIPT[shown - 1].score ?? 0 : 0;
  const lab = label(score);

  return (
    <div ref={root} className="relative mx-auto w-full max-w-[380px]">
      {/* Phone */}
      <div className="relative rounded-[44px] border-2 border-line bg-surface p-2.5 shadow-[0_40px_120px_-40px_rgb(47_208_122/0.35)]">
        <div className="overflow-hidden rounded-[34px] border border-line bg-bg">
          <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-primary-tint text-primary"><UserRound size={18} /></div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">Riverside Towers</p>
              <p className="text-xs text-primary">{typing === 'ai' ? 'typing…' : 'online'}</p>
            </div>
            <span className="pill !bg-primary-tint !text-primary"><Zap size={12} />Dartit</span>
          </div>
          <div className="flex items-center gap-2 border-b border-line bg-surface-2/60 px-4 py-2 text-[11px] text-muted">
            <Megaphone size={12} className="text-primary" /> From ad: <span className="font-semibold text-text">Spring launch · 2 bed</span>
          </div>
          <div ref={box} className="dot-grid h-[400px] space-y-2 overflow-y-auto px-3 py-4 [scrollbar-width:none]" aria-live="polite">
            <AnimatePresence initial={false}>
              {SCRIPT.slice(0, shown).map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className={`flex ${m.from === 'ai' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug shadow-sm ${m.from === 'ai' ? 'rounded-br-md bg-bubble-out text-ink' : 'rounded-bl-md bg-bubble-in text-ink'}`}>
                    {m.text}
                    <span className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-muted">
                      {m.from === 'ai' ? <>Dartit AI · now <CheckCheck size={12} className="text-primary" /></> : 'now'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {typing && (
              <div className={`flex ${typing === 'ai' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-1 rounded-2xl px-3.5 py-3 ${typing === 'ai' ? 'bg-bubble-out' : 'bg-bubble-in'}`}>
                  {[0, 1, 2].map((d) => (
                    <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-muted"
                      animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }} />
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 border-t border-line bg-surface px-3 py-2.5">
            <div className="flex-1 rounded-full bg-surface-2 px-4 py-2 text-xs text-muted">Message</div>
            <div className="grid h-8 w-8 place-items-center rounded-full bg-primary text-on-primary"><Send size={14} /></div>
          </div>
        </div>
      </div>

      {/* Score card */}
      <motion.div
        className="card absolute top-28 -left-6 hidden w-44 p-3.5 shadow-xl sm:block lg:-left-36"
        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Lead score</p>
          <span className={lab === 'Hot' ? 'tag-hot' : lab === 'Qualified' ? 'tag-warm' : 'tag-cold'}>{lab}</span>
        </div>
        <p className="mt-1 text-3xl font-black text-ink tabular-nums">{score}</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
          <motion.div className="h-full rounded-full" style={{ background: score >= 80 ? 'var(--accent)' : 'var(--primary)' }}
            animate={{ width: `${score}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        </div>
        <ul className="mt-3 space-y-1 text-[11px] text-text">
          <li className={`flex items-center gap-1.5 ${shown >= 3 ? 'text-ink' : 'opacity-40'}`}><Check size={12} className="text-primary" />Budget: $350k</li>
          <li className={`flex items-center gap-1.5 ${shown >= 5 ? 'text-ink' : 'opacity-40'}`}><Check size={12} className="text-primary" />Timing: 3 months</li>
          <li className={`flex items-center gap-1.5 ${shown >= 7 ? 'text-ink' : 'opacity-40'}`}><Check size={12} className="text-primary" />Visit: Sat 11am</li>
        </ul>
      </motion.div>

      {/* Handoff toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="card absolute -right-2 bottom-16 w-64 p-3.5 shadow-2xl lg:-right-24"
            initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          >
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-white"><Flame size={15} /></span>
              <p className="text-sm font-bold text-ink">Hot lead for Maya</p>
            </div>
            <p className="mt-2 text-[12.5px] leading-snug text-text">Sam · 2 bed to live in · $350k · moving in 3 months · visit Sat 11am</p>
            <div className="mt-2.5 flex gap-1.5">
              <span className="pill">Open lead</span><span className="pill">Call</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
