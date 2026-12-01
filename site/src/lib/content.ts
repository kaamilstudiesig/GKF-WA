// Shared copy. Voice: simple English, outcomes first, no hype (see docs/brand/DESIGN.md).
export const PLANS = [
  {
    id: 'chat', name: 'Chat', tag: 'Answer and qualify every lead',
    for: 'For businesses that want every lead answered and sorted.',
    features: [
      'AI assistant on WhatsApp, replies in seconds, 24/7',
      'Leads from ads, Instagram, website forms and portals',
      'Qualification: need, budget, timing and status',
      'Lead briefs and alerts on your team’s WhatsApp',
      'Lead queue with pick-up timer and escalation',
      'CRM with live pipeline, follow-ups and phone app',
      'Setup for your industry',
    ],
  },
  {
    id: 'growth', name: 'Growth', tag: 'Turn ad spend into proven sales', popular: true,
    for: 'For businesses that want to know which ads make money.',
    features: [
      'Everything in Chat',
      'Revenue and ROAS for every ad and campaign',
      'The Analyser: answers and suggestions from your results',
      'Weekly reports for owners and agencies',
      'Sales sent back to Meta to improve your ads',
      'Zoho CRM two-way sync',
      'Payment links that record the sale',
    ],
  },
  {
    id: 'enterprise', name: 'Enterprise', tag: 'For high-volume sales teams',
    for: 'For brands spending heavily on Meta ads, with large teams.',
    features: [
      'Everything in Growth',
      'Several brands, teams and numbers',
      'Custom CRM and lead-source connections',
      'Dedicated onboarding and support',
      'Service levels in your contract',
      'Data protection terms for your legal team',
    ],
  },
];

export const FAQ_HOME = [
  { q: 'Is this a chatbot?', a: 'No. A chatbot answers questions and ends the chat. Dartit answers, qualifies and ranks every lead, hands the ready ones to the right salesperson, times the pick-up, records the outcome, and links every sale back to the ad that brought it.' },
  { q: 'Do I need a new WhatsApp number?', a: 'Usually not. Dartit works on the official WhatsApp Business Platform with your own number. If another provider sends your WhatsApp messages today, we move the number or add a second one.' },
  { q: 'What happens when the AI doesn’t know an answer?', a: 'It only answers from the facts you give it. When it isn’t sure, or the lead asks for a person, a complaint or a discount, it hands the chat to your team. When your team replies, the AI steps back.' },
  { q: 'Who pays for WhatsApp messages?', a: 'Meta bills WhatsApp message fees directly to your own Meta account. Dartit doesn’t resell or mark them up.' },
  { q: 'Which CRMs does it work with?', a: 'Dartit has its own CRM built in, with a pipeline, follow-ups and a phone app. It also syncs both ways with Zoho CRM. Other CRMs can be connected on request.' },
  { q: 'How long does it take to go live?', a: 'About one day once we have your business details, prices and WhatsApp access. You can change your facts, prices and offers yourself after that, with no code.' },
  { q: 'Do you train AI on my customers’ chats?', a: 'No. Your data is used only to run your account. You can export it at any time, and it is deleted when you leave.' },
  { q: 'We are a marketing agency. Can we use it for our clients?', a: 'Yes. The Agency plan gives you a white-label workspace for each client and one dashboard across all of them, so you can prove which ads make money.' },
];

export const INTEGRATIONS = ['WhatsApp Business Platform', 'Instagram', 'Meta Ads', 'Meta Conversions API', 'Meta Lead Ads', 'Zoho CRM', 'Razorpay', 'Website forms', 'Listing portals', 'QR codes', 'CSV export'];
