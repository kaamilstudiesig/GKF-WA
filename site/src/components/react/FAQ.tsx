import * as Accordion from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';

export default function FAQ({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Accordion.Root type="single" collapsible className="grid gap-3">
      {items.map((x, i) => (
        <Accordion.Item key={i} value={`q${i}`} className="card overflow-hidden data-[state=open]:border-primary/60">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[16px] font-semibold text-ink sm:px-6 sm:py-5 sm:text-lg">
              {x.q}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2 text-primary transition-transform duration-300 group-data-[state=open]:rotate-45">
                <Plus size={16} />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-[acc-up_0.25s_ease] data-[state=open]:animate-[acc-down_0.3s_ease]">
            <p className="px-5 pb-5 text-[15px] leading-relaxed text-text sm:px-6">{x.a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
      <style>{`
        @keyframes acc-down { from { height: 0 } to { height: var(--radix-accordion-content-height) } }
        @keyframes acc-up { from { height: var(--radix-accordion-content-height) } to { height: 0 } }
      `}</style>
    </Accordion.Root>
  );
}
