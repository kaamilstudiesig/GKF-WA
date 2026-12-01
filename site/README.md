# Dartit website

The marketing site for Dartit: home, pricing, agencies, security, book a demo, and a 404 page. It's separate from the product app (the bot and CRM in the repo root) and has its own `package.json`.

**Built with** (all open source):
- [Astro](https://astro.build): static pages, fast and good for search
- React islands for the interactive parts
- Tailwind CSS 4
- [Motion](https://motion.dev) for animation
- [Radix UI](https://www.radix-ui.com) for the accessible slider, tabs and accordion
- [Lucide](https://lucide.dev) icons
- Inter (variable, with the display cut at large sizes) via Fontsource

The colours and rules come from the Dartit brand guide (pair P2): spruce black, neon spruce and tomato in dark mode; cream, spruce and tomato in light mode. The site follows the visitor's system setting and has a toggle.

## Run it

```bash
cd site
npm install
npm run dev        # http://localhost:4321
npm run build      # static files in site/dist
npm run preview    # serve the build
```

## Before going live

1. **Logo.** Copy these four files from the brand kit (`Dartit-brand-kit.zip`, folder `logo/`) into `site/public/brand/`. The site switches from the placeholder to them automatically:
   - `dartit-logo-dark-transparent.svg`
   - `dartit-logo-light-transparent.svg`
   - `dartit-mark-dark.svg`
   - `dartit-mark-light.svg`

   Also replace `public/favicon.svg` with the mark.
2. **Contact and links.** In `src/config.ts`, set:
   - the domain (`url`), and the same domain in `public/robots.txt`;
   - Dartit's WhatsApp number and email: the demo form opens WhatsApp, or email, with the visitor's details filled in;
   - the CRM login link;
   - the privacy, terms and data deletion links. The product app already serves these pages.
3. **Check the claims.** The Security page and the FAQ match the client agreement (`docs/CLIENT_AGREEMENT.md`). If the product changes, update both.

## Deploy

`npm run build` makes a plain static site in `site/dist`, so any static host works: Cloudflare Pages, Netlify or Vercel (free tiers), with build command `npm run build`, root folder `site`, output `dist`.

## Where things are

| Path | What |
|---|---|
| `src/config.ts` | Domain, contact, links, menu |
| `src/lib/content.ts` | Plans, FAQ, integrations (shared copy) |
| `src/styles/global.css` | Brand colour tokens (light and dark) and shared styles |
| `src/pages/` | One file per page |
| `src/components/react/` | Interactive parts: hero chat, reply-time slider, chatbot toggle, loop steps, lead filter, lead queue timer, pipeline, revenue per ad, Analyser, industries, value calculator, FAQ, demo form |

All numbers, names and chats on the site are sample data and are labelled that way. Don't add customer logos, testimonials or result numbers until a client has agreed to them.
