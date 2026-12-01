import * as Tabs from '@radix-ui/react-tabs';
import { motion } from 'motion/react';
import { Building2, Dumbbell, GraduationCap, Stethoscope, Wrench } from 'lucide-react';

const IND = [
  { id: 're', icon: Building2, t: 'Real estate', points: ['Projects, unit types and prices', 'Books site visits in chat', 'Hands off to a property advisor'],
    chat: [['lead', 'Any 3 bed villas under $900k?'], ['ai', 'Yes, at Palm Grove from $860k, handover next spring. Is this to live in or to invest?']] },
  { id: 'cl', icon: Stethoscope, t: 'Clinics', points: ['Services, prices and timings', 'Books consultations', 'Medical questions go straight to staff'],
    chat: [['lead', 'How much is a skin consultation?'], ['ai', 'A consultation is $60, and it is adjusted if you go ahead with treatment. Would Tuesday or Thursday suit you?']] },
  { id: 'fi', icon: Dumbbell, t: 'Fitness', points: ['Trials, plans and memberships', 'Books a free trial', 'Hands off to a coach'],
    chat: [['lead', 'Do you have a trial?'], ['ai', 'Yes, your first class is free. Are you training for weight loss, strength or something else?']] },
  { id: 'ed', icon: GraduationCap, t: 'Education', points: ['Courses, batches and fees', 'Books counselling calls', 'Hands off to a counsellor'],
    chat: [['lead', 'When does the next data course start?'], ['ai', 'The next batch starts on the 3rd, weekends only. Is this for you or for someone else?']] },
  { id: 'sv', icon: Wrench, t: 'Services', points: ['Packages and appointments', 'Books a call or visit', 'Hands off to the right team'],
    chat: [['lead', 'Can you quote for a kitchen remodel?'], ['ai', 'Happy to. Roughly how big is the kitchen, and when are you hoping to start?']] },
];

export default function Industries() {
  return (
    <Tabs.Root defaultValue="re" className="card overflow-hidden">
      <Tabs.List className="flex gap-1 overflow-x-auto border-b-2 border-line p-2 [scrollbar-width:none]" aria-label="Industries">
        {IND.map((x) => (
          <Tabs.Trigger key={x.id} value={x.id}
            className="flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-muted transition hover:text-ink data-[state=active]:bg-primary data-[state=active]:text-on-primary">
            <x.icon size={16} /> {x.t}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {IND.map((x) => (
        <Tabs.Content key={x.id} value={x.id} className="grid gap-6 p-6 sm:p-8 md:grid-cols-2 focus:outline-none">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="text-2xl font-bold">Built for how {x.t.toLowerCase()} sells</h3>
            <ul className="mt-5 space-y-3">
              {x.points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[15px] text-ink"><span className="h-2 w-2 rounded-full bg-primary" />{p}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted">You change your facts, prices and offers yourself. No code.</p>
          </motion.div>
          <div className="dot-grid space-y-2 rounded-2xl bg-bg p-4">
            {x.chat.map(([from, text], i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.5 }}
                className={`flex ${from === 'ai' ? 'justify-end' : 'justify-start'}`}>
                <p className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[14px] text-ink ${from === 'ai' ? 'rounded-br-md bg-bubble-out' : 'rounded-bl-md bg-bubble-in'}`}>{text}</p>
              </motion.div>
            ))}
          </div>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
