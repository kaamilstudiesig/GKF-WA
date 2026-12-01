import { useState } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { motion } from 'motion/react';
import { Clock, Flame, Snowflake, ThermometerSun } from 'lucide-react';

// Reply time steps, in minutes. The "temperature" is an illustration of how interest fades, not a measured curve.
const STEPS = [
  { m: 0.1, label: '5 seconds', who: 'Dartit' },
  { m: 5, label: '5 minutes', who: 'A very fast team' },
  { m: 60, label: '1 hour', who: 'A busy team' },
  { m: 240, label: '4 hours', who: 'After a meeting' },
  { m: 720, label: 'Next morning', who: 'A night lead' },
  { m: 2880, label: '2 days', who: 'A weekend lead' },
];
const heat = (m: number) => Math.max(4, Math.round(100 * Math.exp(-m / 180)));

export default function ReplyGap() {
  const [i, setI] = useState(2);
  const s = STEPS[i];
  const h = heat(s.m);
  const state = h > 70 ? { t: 'Hot', icon: Flame, c: 'var(--accent)', note: 'Still on your ad, still deciding. The best moment to qualify.' }
    : h > 25 ? { t: 'Cooling', icon: ThermometerSun, c: 'var(--primary)', note: 'They have moved on to other tabs, and other businesses.' }
    : { t: 'Cold', icon: Snowflake, c: 'var(--muted)', note: 'They have already spoken to someone else. You paid for this click.' };
  const Icon = state.icon;
  return (
    <div className="card grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]" >
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold text-muted"><Clock size={16} className="text-primary" /> Your first reply arrives after</p>
        <p className="mt-2 text-4xl font-black text-ink sm:text-5xl">{s.label}</p>
        <p className="mt-1 text-sm text-muted">{s.who}</p>
        <Slider.Root className="relative mt-8 flex h-6 w-full touch-none select-none items-center" value={[i]} min={0} max={STEPS.length - 1} step={1}
          onValueChange={(v) => setI(v[0])} aria-label="Reply time">
          <Slider.Track className="relative h-2 grow overflow-hidden rounded-full bg-surface-2">
            <Slider.Range className="absolute h-full rounded-full bg-primary" />
          </Slider.Track>
          <Slider.Thumb className="block h-6 w-6 rounded-full border-4 border-primary bg-bg shadow-lg transition hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30" />
        </Slider.Root>
        <div className="mt-3 flex justify-between text-[11px] text-muted"><span>Seconds</span><span>Days</span></div>
      </div>
      <div className="rounded-2xl bg-surface-2 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-muted">The lead is</p>
          <Icon style={{ color: state.c }} size={22} />
        </div>
        <motion.p key={state.t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-3xl font-black" style={{ color: state.c }}>{state.t}</motion.p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-bg">
          <motion.div className="h-full rounded-full" animate={{ width: `${h}%`, backgroundColor: state.c }} transition={{ type: 'spring', stiffness: 140, damping: 22 }} />
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-text">{state.note}</p>
      </div>
    </div>
  );
}
