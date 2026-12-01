// Site-wide settings. Change these, not the components.
export const SITE = {
  name: 'Dartit',
  tagline: 'Just Dartit.',
  pitch: 'Get more sales from the leads you already have.',
  description:
    'Dartit answers every ad lead on WhatsApp in seconds, qualifies them, hands only ready buyers to your sales team, and shows which ad made each sale.',
  // Replace with the real domain before going live (also in public/robots.txt).
  url: 'https://dartit.example',
  // Contact. The demo form sends to WhatsApp first, email as a fallback.
  whatsappNumber: '910000000000', // digits only, with country code. TODO: Dartit's own number
  email: 'hello@dartit.example', // TODO
  // Product legal pages (served by the app). TODO: point at the live domain.
  legal: {
    privacy: 'https://wa.dartit.example/privacy',
    terms: 'https://wa.dartit.example/terms',
    dataDeletion: 'https://wa.dartit.example/data-deletion',
  },
  crmLogin: 'https://crm.dartit.example/login', // TODO
};

export const NAV = [
  { href: '/#product', label: 'Product' },
  { href: '/#how', label: 'How it works' },
  { href: '/agencies', label: 'Agencies' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/security', label: 'Security' },
];

export const waLink = (text: string) =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
