import { useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { ChevronRight, X } from 'lucide-react';

const COLS = ['New', 'Visit booked', 'Visited', 'Sold'] as const;
const SHORT = ['New', 'Booked', 'Visited', 'Sold'];
type Lead = { id: number; name: string; note: string; col: number; amount?: string; hot?: boolean };
const START: Lead[] = [
  { id: 1, name: 'Sam C.', note: '2 bed · $350k', col: 1, hot: true },
  { id: 2, name: 'Lena P.', note: 'Trial class', col: 0 },
  { id: 3, name: 'Omar K.', note: 'Villa · $1.2M', col: 2, hot: true },
  { id: 4, name: 'Priya S.', note: 'Consultation', col: 0, hot: true },
  { id: 5, name: 'Jon D.', note: 'Annual plan', col: 3, amount: '$1,200' },
];

export default function Pipeline() {
  const [leads, setLeads] = useState(START);
  const [toast, setToast] = useState<string | null>(null);
  const move = (id: number) => {
    setLeads((ls) => ls.map((l) => {
      if (l.id !== id || l.col >= 3) return l;
      const col = l.col + 1;
      const n = { ...l, col, amount: col === 3 ? (l.note.match(/\$[\d.,]+[kM]?/)?.[0] ?? '$900') : l.amount };
      setToast(col === 3 ? `${l.name} marked Sold · ${n.amount}. Sent to Meta.` : `${l.name} moved to ${COLS[col]}`);
      setTimeout(() => setToast(null), 2200);
      return n;
    }));
  };
  const lose = (id: number) => {
    const l = leads.find((x) => x.id === id);
    setLeads((ls) => ls.filter((x) => x.id !== id));
    setToast(`${l?.name} marked Lost · reason: price`);
    setTimeout(() => setToast(null), 2200);
  };
  return (
    <div className="card relative overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-muted">Live pipeline · tap a card to move it</p>
        <button type="button" className="text-xs font-semibold text-primary hover:underline" onClick={() => setLeads(START)}>Reset</button>
      </div>
      <LayoutGroup>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {COLS.map((c, ci) => (
            <div key={c} className="min-h-[150px] rounded-2xl bg-surface-2 p-2">
              <p className="mb-2 flex items-center justify-between px-1.5 text-[12px] font-bold text-ink">{c}<span className="text-muted">{leads.filter((l) => l.col === ci).length}</span></p>
              <div className="space-y-2">
                {leads.filter((l) => l.col === ci).map((l) => (
                  <motion.div layout layoutId={`lead-${l.id}`} key={l.id} transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className={`group rounded-xl border-2 bg-surface p-2.5 ${ci === 3 ? 'border-primary' : 'border-line'}`}>
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-[13px] font-bold text-ink">{l.name}</p>
                      {l.hot && ci < 3 && <span className="h-2 w-2 shrink-0 rounded-full bg-accent" title="Hot" />}
                    </div>
                    <p className="truncate text-[11.5px] text-muted">{ci === 3 && l.amount ? `Sold · ${l.amount}` : l.note}</p>
                    {ci < 3 && (
                      <div className="mt-2 flex gap-1">
                        <button type="button" onClick={() => move(l.id)} className="flex flex-1 items-center justify-center gap-0.5 rounded-lg bg-primary-tint py-1 text-[11px] font-semibold text-primary hover:bg-primary hover:text-on-primary">
                          {SHORT[ci + 1]} <ChevronRight size={12} />
                        </button>
                        <button type="button" onClick={() => lose(l.id)} aria-label={`Mark ${l.name} lost`} className="grid w-6 place-items-center rounded-lg bg-bg text-muted hover:text-accent"><X size={12} /></button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </LayoutGroup>
      {toast && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="absolute inset-x-4 bottom-4 rounded-xl bg-ink px-4 py-2.5 text-center text-sm font-semibold text-bg shadow-xl">
          {toast}
        </motion.div>
      )}
    </div>
  );
}
