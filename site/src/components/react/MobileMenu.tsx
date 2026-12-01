import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

export default function MobileMenu({ links, login }: { links: { href: string; label: string }[]; login: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
        className="grid h-10 w-10 place-items-center rounded-full border-2 border-line text-ink"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-line bg-bg px-4 pt-6 pb-10"
          >
            <ul className="flex flex-col gap-1">
              {links.map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3.5 text-2xl font-bold text-ink hover:bg-surface">
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-8 grid gap-3">
              <a href="/demo" className="btn-primary w-full">Book a demo</a>
              <a href={login} className="btn-ghost w-full">Log in</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
