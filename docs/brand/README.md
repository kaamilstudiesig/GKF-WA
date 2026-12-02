# Dartit brand

Everything you need to make something look and sound like Dartit: the product, the website, decks, ads, videos and documents.

![Dartit logo and colours](brand-preview.png)

**Status:** the colours and logo are final (pair "P2", decided 16 Nov 2026). Fonts aren't decided yet; use Inter until they are.

## What's in this folder

| File | What it is |
|---|---|
| [`DESIGN.md`](DESIGN.md) | **The brand guide.** Name, logo rules, full colour system (light and dark), headline highlights, supporting graphics, typography and voice. Read this first. |
| [`logo/`](logo/) | The 8 final logo files (SVG, text converted to outlines) |
| [`brand-preview.png`](brand-preview.png) | One-page preview of the logos and main colours |

### Logo files

| File | Use it for |
|---|---|
| `logo/dartit-logo-light.svg` | Full logo on a cream background |
| `logo/dartit-logo-light-transparent.svg` | Full logo for light backgrounds (cream, white) |
| `logo/dartit-logo-dark.svg` | Full logo on a spruce black background |
| `logo/dartit-logo-dark-transparent.svg` | Full logo for dark backgrounds |
| `logo/dartit-mark-light.svg` | Mark only, for light backgrounds |
| `logo/dartit-mark-light-bg.svg` | Mark only, on cream (app icon, avatar) |
| `logo/dartit-mark-dark.svg` | Mark only, for dark backgrounds |
| `logo/dartit-mark-dark-bg.svg` | Mark only, on spruce black (app icon, avatar) |

## The short version

- **Name:** "Dartit", one word, capital D only. Never "DartIt" or "DARTIT" in running text. Say it "Dart it".
- **Tagline:** Just Dartit.
- **Pitch:** Get more sales from the leads you already have.
- **Colours:** three bases, Clotted Cream `#EEE2CB`, Spruce Velvet `#1B4532` and Heirloom Tomato `#EE4129`. Dark mode uses Spruce Black `#0A120E` and Neon Spruce `#2FD07A`. Tomato is the accent only (about 10% of a page).
- **Voice:** simple English, short sentences, outcomes not features, no hype words, no emojis. "Not a chatbot. It makes your team faster."
- **Example data:** fictional names and numbers only.

## Where the brand is used

| Place | Files |
|---|---|
| CRM (white-label default) | `crm/public/brand/dartit/` (same logo files), `crm/src/branding.js` |
| Marketing website | The [DartIt repo](https://github.com/kaamilstudiesig/DartIt) (Astro); its colour tokens follow `DESIGN.md` |

When the brand changes, update `DESIGN.md` and the logo files here first, then copy the logo files to the places above.
