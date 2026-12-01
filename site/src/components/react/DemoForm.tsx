import { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Mail, MessageCircle } from 'lucide-react';

// No backend: the form builds a message and opens WhatsApp (or email) with it filled in.
type Props = { whatsapp: string; email: string };
const SIZES = ['Under 500', '500 to 2,000', '2,000 to 10,000', 'Over 10,000'];
const TYPES = ['Real estate', 'Clinic or healthcare', 'Fitness', 'Education', 'Services', 'Marketing agency', 'Other'];

export default function DemoForm({ whatsapp, email }: Props) {
  const [f, setF] = useState({ name: '', company: '', type: TYPES[0], leads: SIZES[1], phone: '', note: '' });
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const text = `Hi Dartit, I'd like a demo.\nName: ${f.name}\nCompany: ${f.company}\nBusiness: ${f.type}\nLeads a month: ${f.leads}\nPhone: ${f.phone}${f.note ? `\nNote: ${f.note}` : ''}`;
  const valid = f.name.trim() && f.company.trim();
  const submit = (via: 'wa' | 'mail') => (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!valid) return;
    const url = via === 'wa'
      ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`
      : `mailto:${email}?subject=${encodeURIComponent(`Demo request: ${f.company}`)}&body=${encodeURIComponent(text)}`;
    window.open(url, via === 'wa' ? '_blank' : '_self', 'noopener');
    setSent(true);
  };
  const input = 'mt-1.5 w-full rounded-xl border-2 border-line bg-bg px-4 py-3 text-[15px] text-ink placeholder:text-muted/70 focus:border-primary focus:outline-none';
  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
        <CheckCircle2 className="mx-auto text-primary" size={44} />
        <h3 className="mt-4 text-2xl font-bold">Thanks, {f.name.split(' ')[0]}.</h3>
        <p className="mt-2 text-text">Send the message that just opened and we’ll reply on WhatsApp with a demo time.</p>
        <button type="button" className="btn-ghost mt-6" onClick={() => setSent(false)}>Edit details</button>
      </motion.div>
    );
  }
  return (
    <form onSubmit={submit('wa')} className="card grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
      <label className="text-sm font-semibold text-text">Your name<input required className={input} value={f.name} onChange={set('name')} autoComplete="name" placeholder="Alex Morgan" /></label>
      <label className="text-sm font-semibold text-text">Company<input required className={input} value={f.company} onChange={set('company')} autoComplete="organization" placeholder="Bayview Homes" /></label>
      <label className="text-sm font-semibold text-text">Business type<select className={input} value={f.type} onChange={set('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="text-sm font-semibold text-text">Leads a month<select className={input} value={f.leads} onChange={set('leads')}>{SIZES.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="text-sm font-semibold text-text sm:col-span-2">Phone (optional)<input className={input} value={f.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="+1 555 000 0000" /></label>
      <label className="text-sm font-semibold text-text sm:col-span-2">Anything we should know? (optional)<textarea rows={3} className={input} value={f.note} onChange={set('note')} placeholder="Where your leads come from, your CRM, your team size…" /></label>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
        <button type="submit" disabled={!valid} className="btn-primary flex-1"><MessageCircle size={18} /> Send on WhatsApp</button>
        <button type="button" disabled={!valid} onClick={submit('mail')} className="btn-ghost flex-1"><Mail size={18} /> Send by email</button>
      </div>
      <p className="text-xs text-muted sm:col-span-2">We use these details only to reply to you.</p>
    </form>
  );
}
