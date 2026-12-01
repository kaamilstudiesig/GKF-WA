import { useEffect, useState } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { animate } from 'motion/react';

const CUR = { USD: { s: '$', loc: 'en-US' }, INR: { s: '₹', loc: 'en-IN' }, AED: { s: 'AED ', loc: 'en-US' } } as const;
type Cur = keyof typeof CUR;

function Field({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label className="text-sm font-semibold text-text">{label}</label>
        <span className="text-lg font-black tabular-nums text-ink">{display}</span>
      </div>
      <Slider.Root className="relative mt-3 flex h-5 w-full touch-none select-none items-center" value={[value]} min={min} max={max} step={step} onValueChange={(v) => onChange(v[0])} aria-label={label}>
        <Slider.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-surface-2"><Slider.Range className="absolute h-full rounded-full bg-primary" /></Slider.Track>
        <Slider.Thumb className="block h-5 w-5 rounded-full border-4 border-primary bg-bg shadow focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30" />
      </Slider.Root>
    </div>
  );
}

function Animated({ v, fmt }: { v: number; fmt: (n: number) => string }) {
  const [x, setX] = useState(v);
  useEffect(() => { const c = animate(x, v, { duration: 0.5, onUpdate: setX }); return () => c.stop(); }, [v]); // eslint-disable-line
  return <>{fmt(x)}</>;
}

export default function ValueCalculator() {
  const [cur, setCur] = useState<Cur>('USD');
  const [leads, setLeads] = useState(800);
  const [close, setClose] = useState(3);
  const [deal, setDeal] = useState(2000);
  const [lift, setLift] = useState(25);
  const C = CUR[cur];
  const fmt = (n: number) => C.s + Math.round(n).toLocaleString(C.loc);
  const now = leads * (close / 100);
  const extra = now * (lift / 100);
  const revenue = extra * deal;
  return (
    <div className="card grid overflow-hidden lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-7 p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-muted">Your numbers</p>
          <div className="flex rounded-full bg-surface-2 p-1 text-xs font-bold">
            {(Object.keys(CUR) as Cur[]).map((k) => (
              <button key={k} type="button" onClick={() => setCur(k)} className={`rounded-full px-3 py-1 ${cur === k ? 'bg-primary text-on-primary' : 'text-muted'}`}>{k}</button>
            ))}
          </div>
        </div>
        <Field label="Leads from ads per month" value={leads} display={leads.toLocaleString(C.loc)} min={100} max={10000} step={100} onChange={setLeads} />
        <Field label="Leads that buy today" value={close} display={`${close}%`} min={0.5} max={15} step={0.5} onChange={setClose} />
        <Field label="Average sale value" value={deal} display={fmt(deal)} min={50} max={50000} step={50} onChange={setDeal} />
        <Field label="More sales from faster replies and follow-up" value={lift} display={`+${lift}%`} min={5} max={60} step={5} onChange={setLift} />
      </div>
      <div className="dot-grid flex flex-col justify-center bg-primary p-6 text-on-primary sm:p-8">
        <p className="text-sm font-semibold opacity-80">Extra sales a month</p>
        <p className="mt-1 text-5xl font-black tabular-nums"><Animated v={extra} fmt={(n) => n.toFixed(1)} /></p>
        <p className="mt-6 text-sm font-semibold opacity-80">Extra revenue a month</p>
        <p className="mt-1 text-4xl font-black tabular-nums sm:text-5xl"><Animated v={revenue} fmt={fmt} /></p>
        <p className="mt-6 text-sm opacity-80">From the same ad spend. Today you close about {now.toFixed(0)} sales a month from these leads.</p>
        <p className="mt-4 text-xs opacity-70">An estimate from your inputs, not a promise. Your pilot shows your real numbers.</p>
      </div>
    </div>
  );
}
