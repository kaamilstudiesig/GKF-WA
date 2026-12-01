import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { BellRing, PhoneCall, ShieldAlert, Timer, UserCheck } from 'lucide-react';

// Demo of the hot-lead queue: a lead is assigned, the clock runs (sped up 20x),
// and it escalates to the manager if nobody picks it up within 5 minutes.
const SPEED = 20;
const LIMIT = 300; // seconds

export default function LeadQueue() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-20% 0px' });
  const reduce = useReducedMotion();
  const [secs, setSecs] = useState(0);
  const [picked, setPicked] = useState(false);
  const escalated = secs >= LIMIT && !picked;

  useEffect(() => {
    if (!inView || picked || secs >= LIMIT + 90 || reduce) return;
    const t = setInterval(() => setSecs((s) => s + SPEED / 10), 100);
    return () => clearInterval(t);
  }, [inView, picked, secs, reduce]);

  const mm = String(Math.floor(secs / 60)).padStart(1, '0');
  const ss = String(Math.floor(secs % 60)).padStart(2, '0');
  const pct = Math.min(100, (secs / LIMIT) * 100);
  const reset = () => { setSecs(0); setPicked(false); };

  return (
    <div ref={ref} className="card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-muted"><Timer size={16} className="text-primary" /> Lead queue</p>
        <span className="pill">Clock sped up {SPEED}x</span>
      </div>
      <div className={`mt-4 rounded-2xl border-2 p-4 transition-colors ${escalated ? 'border-accent bg-accent/10' : 'border-line bg-surface-2'}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-bold text-ink">Sam Carter <span className="tag-hot ml-1">Hot</span></p>
            <p className="mt-1 text-[13px] text-text">2 bed · $350k · visit Sat 11am</p>
            <p className="mt-2 flex items-center gap-1.5 text-[13px] text-muted"><UserCheck size={14} /> Assigned to <b className="text-ink">Maya</b></p>
          </div>
          <div className="text-right">
            <p className={`text-3xl font-black tabular-nums ${escalated ? 'text-accent' : 'text-ink'}`}>{mm}:{ss}</p>
            <p className="text-[11px] text-muted">since assigned</p>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-bg">
          <motion.div className="h-full rounded-full" animate={{ width: `${pct}%`, backgroundColor: pct >= 100 ? 'var(--accent)' : 'var(--primary)' }} />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-muted"><span>0:00</span><span>5:00 escalates</span></div>
      </div>
      <AnimatePresence mode="wait">
        {picked ? (
          <motion.div key="p" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 flex items-center gap-2 rounded-2xl bg-primary-tint p-3.5 text-sm font-semibold text-primary">
            <PhoneCall size={16} /> Picked up in {mm}:{ss}. Speed to lead is recorded for Maya.
          </motion.div>
        ) : escalated ? (
          <motion.div key="e" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 flex items-center gap-2 rounded-2xl bg-accent p-3.5 text-sm font-semibold text-white">
            <ShieldAlert size={16} /> Not picked up in 5 minutes. Alert sent to the manager.
          </motion.div>
        ) : (
          <motion.div key="w" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 flex items-center gap-2 rounded-2xl bg-surface-2 p-3.5 text-sm text-text">
            <BellRing size={16} className="text-primary" /> Maya got the brief on her WhatsApp. Waiting for her to reply…
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-4 flex gap-2">
        <button type="button" className="btn-primary flex-1 !py-2.5 text-sm" disabled={picked} onClick={() => setPicked(true)}>Pick up as Maya</button>
        <button type="button" className="btn-ghost !py-2.5 text-sm" onClick={reset}>Restart</button>
      </div>
    </div>
  );
}
