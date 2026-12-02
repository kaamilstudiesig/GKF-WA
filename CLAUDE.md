# CLAUDE.md

Context for Claude Code (and humans) working in this repo.

## What this is

**Lead Engine** (working name): the revenue layer between Meta ads and sales, for any business that runs Meta ads to get leads (not tied to an industry). A WhatsApp AI front desk + staff CRM capture and convert leads, record the real sale, report ₹ per ad, and send an early buying signal plus real outcomes back to Meta. Sold mainly through marketing agencies. Live pilot: Goldkraft Fitness (GKF), a gym in Bengaluru; first client, not the target market. One Node 24 / Express app serves the bot (`wa.*` host) and the CRM (`crm.*` host) on one Postgres database, hosted on Heroku (`gkf-wa`).

Read before larger changes: `docs/ARCHITECTURE.md`, `docs/PRODUCT_PLAN.md`, `docs/META_PLATFORM.md`, `docs/TEAM.md` (owners and task IDs).

Brand (name, logo, colours, voice): `docs/brand/` (start with `docs/brand/README.md` and `DESIGN.md`). Use it for anything client-facing.

## Commands

- `npm ci`: install
- `npm run dev`: bot on http://localhost:3000, CRM on http://crm.localhost:3000 (PGlite in `./data/pglite`, no services needed)
- `npm run dev:demo-data`: sample leads (stop the dev server first; PGlite allows one process)
- `npm test`: all tests (bot `test/`, CRM `test/crm/`) on in-memory PGlite with fake Meta/OpenRouter
- `npm run migrate`: apply migrations

## Rules

- Work on a branch and open a PR; never push to `main`. CI runs `npm test`. Each PR also gets an automatic Claude review comment (`.claude/skills/pr-review/SKILL.md`); fix its findings before asking for a merge.
- Owners: Kaamil owns `src/`, `scripts/`, infra and Meta; Krishna owns `crm/` and `test/crm/`. Cross-area changes need an agreed contract (see `docs/TEAM.md`).
- Never commit or print secrets (tokens, keys, passwords). `.env` is git-ignored; `.env.example` lists the variables.
- Tests must never call Meta, OpenRouter or Telegram. Use the existing fakes (`aiService.transport`, `whatsappService.transport`, `notifyService.sendOverride`).
- Don't run paid AI calls (`scripts/eval.js`, ad-hoc OpenRouter requests) without the user's OK. Keep AI to one call per reply.
- Migrations are append-only (`src/db/schema.js`, `crm/src/migrations.js`); never edit one that already ran.
- Don't deploy to Heroku or change production config unless the user explicitly asks.
- Stay business-agnostic: never build for one industry in code. Differences between business types live in presets (`src/config/verticals.js`) and the business profile.
- Business facts (name, hours, plans, policies…) live in the `business_profile` table and are edited on the CRM's Business settings page. Read them through `src/config/gymConfig.js`; never hard-code a business fact in code or prompts. Selling method per business type lives in `src/config/verticals.js`.
- The bot must stay business-scoped (Meta bans general-purpose AI assistants) and must never invent facts beyond the business profile.
- Bot replies: simple Indian English (or the lead's language), no em dashes, no markdown, at most one question and only when it qualifies the lead.
- `leads.wa_id` is the lead key: a phone number or Meta's business-scoped user ID (e.g. `IN.1234...`) for users who hide their phone. Never assume it's digits; use `leads.phone` (may be null), `src/services/identity.js` and the CRM's `util.contactLabel` / `util.leadPhone`.
- CRM UI: follow `docs/UI_GUIDE.md`. Build on daisyUI 5 + Tailwind 4 components (no hand-written CSS), design for 375px first, and check screens in the browser at phone and desktop width before a PR. `npm run build:css` builds `crm/public/css/app.css` (generated, not committed).
- Update the relevant doc in `docs/` in the same PR when behaviour changes.
- The client agreement promises specific features, service levels and safeguards (`docs/CLIENT_AGREEMENT.md`). If a change removes or weakens one, say so in the PR and update that doc.
