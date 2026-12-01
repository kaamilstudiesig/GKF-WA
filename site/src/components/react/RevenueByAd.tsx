import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

type Row = { ad: string; leads: number; sales: number; revenue: number; spend: number };
const DATA: Record<string, Row[]> = {
  'Last 7 days': [
    { ad: 'Spring launch · video', leads: 182, sales: 6, revenue: 41000, spend: 3200 },
    { ad: 'Price drop · carousel', leads: 240, sales: 3, revenue: 15600, spend: 3900 },
    { ad: 'Site visit offer · image', leads: 96, sales: 5, revenue: 33500, spend: 2100 },
    { ad: 'Testimonial · reel', leads: 310, sales: 1, revenue: 4800, spend: 4600 },
  ],
  'Last 30 days': [
    { ad: 'Spring launch · video', leads: 760, sales: 22, revenue: 151000, spend: 12800 },
    { ad: 'Price drop · carousel', leads: 980, sales: 11, revenue: 61200, spend: 15200 },
    { ad: 'Site visit offer · image', leads: 410, sales: 19, revenue: 128400, spend: 8700 },
    { ad: 'Testimonial · reel', leads: 1240, sales: 4, revenue: 19900, spend: 18100 },
  ],
};
const money = (n: number) => '$' + n.toLocaleString('en-US');

export default function RevenueByAd() {
  const [range, setRange] = useState<keyof typeof DATA>('Last 30 days');
  const [sort, setSort] = useState<'revenue' | 'leads'>('revenue');
  const rows = [...DATA[range]].sort((a, b) => b[sort] - a[sort]);
  const max = Math.max(...rows.map((r) => r[sort]));
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-full bg-surface-2 p-1 text-sm font-semibold">
          {Object.keys(DATA).map((k) => (
            <button key={k} type="button" onClick={() => setRange(k)} className={`rounded-full px-3.5 py-1.5 transition ${range === k ? 'bg-primary text-on-primary' : 'text-muted hover:text-ink'}`}>{k}</button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted">
          Rank by
          {(['revenue', 'leads'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setSort(k)} className={`rounded-full border-2 px-3 py-1 font-semibold capitalize transition ${sort === k ? 'border-primary text-primary' : 'border-line hover:text-ink'}`}>{k}</button>
          ))}
        </div>
      </div>
      <ul className="mt-6 space-y-4">
        {rows.map((r) => {
          const roas = r.revenue / r.spend;
          const good = roas >= 5;
          return (
            <motion.li layout key={r.ad} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-[15px] font-semibold text-ink">{r.ad}</p>
                <p className="shrink-0 text-sm tabular-nums text-muted">
                  {r.leads} leads · {r.sales} sales · <b className="text-ink">{money(r.revenue)}</b>
                </p>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <motion.div className="h-full rounded-full" style={{ background: good ? 'var(--primary)' : 'var(--accent)' }}
                    initial={{ width: 0 }} animate={{ width: `${(r[sort] / max) * 100}%` }} transition={{ type: 'spring', stiffness: 90, damping: 20 }} />
                </div>
                <span className={`flex w-28 shrink-0 items-center justify-end gap-1 whitespace-nowrap text-sm font-bold tabular-nums ${good ? 'text-primary' : 'text-accent'}`}>
                  {good ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}{roas.toFixed(1)}x ROAS
                </span>
              </div>
            </motion.li>
          );
        })}
      </ul>
      <p className="mt-6 rounded-2xl bg-surface-2 p-4 text-sm text-text">
        Rank by leads and the reel looks best. Rank by revenue and it’s the worst ad you run. <b className="text-ink">That’s the difference Dartit shows you.</b>
      </p>
      <p className="sample-note mt-3">Sample data.</p>
    </div>
  );
}
