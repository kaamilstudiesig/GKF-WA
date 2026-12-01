import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, X } from 'lucide-react';

const ROWS = [
  ['Answers FAQs', 'Answers, qualifies and ranks every lead'],
  ['Ends the chat', 'Sends ready buyers to the right salesperson'],
  ['Same reply for everyone', 'Asks about need, budget and timing'],
  ['Forgets the lead', 'Tracks every lead from first message to sale'],
  ['No idea which ad worked', 'Links every sale to the ad that brought it'],
];

export default function ChatbotVsDartit() {
  const [on, setOn] = useState(true);
  return (
    <div className="card p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg font-bold text-ink">{on ? 'With Dartit' : 'With a normal chatbot'}</p>
        <button
          type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)}
          className="relative flex h-11 w-[232px] items-center rounded-full border-2 border-line bg-surface-2 p-1 text-sm font-semibold"
        >
          <motion.span className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-primary"
            animate={{ x: on ? '100%' : '0%' }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
          <span className={`relative z-10 flex-1 text-center transition ${!on ? 'text-on-primary' : 'text-muted'}`}>Chatbot</span>
          <span className={`relative z-10 flex-1 text-center transition ${on ? 'text-on-primary' : 'text-muted'}`}>Dartit</span>
        </button>
      </div>
      <ul className="mt-6 grid gap-2.5">
        {ROWS.map(([bad, good], i) => (
          <li key={i} className="relative overflow-hidden rounded-2xl bg-surface-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={on ? 'on' : 'off'}
                initial={{ opacity: 0, x: on ? 24 : -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: on ? -24 : 24 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
                className="flex items-center gap-3 px-4 py-3.5"
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${on ? 'bg-primary text-on-primary' : 'bg-line text-muted'}`}>
                  {on ? <Check size={15} strokeWidth={3} /> : <X size={15} strokeWidth={3} />}
                </span>
                <span className={`text-[15px] ${on ? 'font-semibold text-ink' : 'text-muted'}`}>{on ? good : bad}</span>
              </motion.div>
            </AnimatePresence>
          </li>
        ))}
      </ul>
    </div>
  );
}
