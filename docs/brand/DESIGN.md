# Dartit brand identity

The source of truth for how Dartit looks. Use it for the product, website, decks, ads and documents.

**Status:** colours and logo are final (pair "P2", 16 Nov 2026). Fonts are **not decided yet** (see [Typography](#typography)).

---

## 1. Brand basics

| | |
|---|---|
| **Name** | Dartit. Write it with a capital D only, as one word: "Dartit", never "DartIt" or "DARTIT" in running text |
| **Say it** | "Dart it" |
| **Tagline** | Just Dartit. |
| **One-line pitch** | Get more sales from the leads you already have. |
| **What we are** | A sales layer between your ads and your revenue. Not a chatbot. |

---

## 2. Logo

### Parts

The logo has two parts:

1. **The mark:** a target (two outer rings and a centre ring) with a dart in the bullseye. The dart has two tones, a main colour and a darker shade for the feathers.
2. **The wordmark:** "Dartit" in heavy type. The dot on the "i" is a round tomato dot, not a letter dot.

Use the full logo (mark + wordmark) where there is room. Use the mark alone for app icons, favicons, profile pictures and small spaces.

### Colours by mode

| Part | Light mode | Dark mode |
|---|---|---|
| Background | Clotted Cream `#EEE2CB` | Spruce Black `#0A120E` |
| Target rings | Spruce Velvet `#1B4532` | Neon Spruce `#2FD07A` |
| Dart (main) | Heirloom Tomato `#EE4129` | Heirloom Tomato `#EE4129` |
| Dart (shade) | Deep Tomato `#C9331C` | Deep Tomato `#C9331C` |
| Wordmark | Spruce Velvet `#1B4532` | Neon Spruce `#2FD07A` |
| "i" dot | Heirloom Tomato `#EE4129` | Heirloom Tomato `#EE4129` |

The tomato dart and the tomato dot stay the same in both modes. That's what ties the two modes together.

### Files (in [`logo/`](logo/))

| File | Use |
|---|---|
| `dartit-logo-light.svg` | Full logo on cream |
| `dartit-logo-light-transparent.svg` | Full logo for light backgrounds (cream, white) |
| `dartit-logo-dark.svg` | Full logo on spruce black |
| `dartit-logo-dark-transparent.svg` | Full logo for dark backgrounds |
| `dartit-mark-light.svg` | Mark only, for light backgrounds |
| `dartit-mark-light-bg.svg` | Mark only, on cream (app icon, avatar) |
| `dartit-mark-dark.svg` | Mark only, for dark backgrounds |
| `dartit-mark-dark-bg.svg` | Mark only, on spruce black (app icon, avatar) |

### Rules

- **Clear space:** keep empty space around the logo at least the height of the "D" in the wordmark. For the mark alone, keep half the mark's width.
- **Minimum size:** full logo at least 120 px wide on screen (30 mm in print). Mark alone at least 24 px.
- **Backgrounds:** the light logo goes on cream or white. The dark logo goes on spruce black or very dark photos. Never put the logo on tomato, mid-green or busy images.

**Don't:**
- Change the logo colours or mix light and dark parts.
- Stretch, rotate, outline or add shadows or glows to the logo.
- Separate the dart from the target, or move the "i" dot.
- Rebuild the wordmark with a different font.
- Use the old logo colours (bright green `#13ED69`, lime `#B8EF52`, orange `#F35B33`).

---

## 3. Colour

Three base colours make up the whole brand. Every other colour is a lighter or darker version of one of them.

| Base | Hex | RGB | Character |
|---|---|---|---|
| **Clotted Cream** | `#EEE2CB` | 238, 226, 203 | Warm, calm, premium |
| **Spruce Velvet** | `#1B4532` | 27, 69, 50 | Trust, money, growth |
| **Heirloom Tomato** | `#EE4129` | 238, 65, 41 | Energy, urgency, the hit |

### Light mode

| Token | Name | Hex | RGB | Use |
|---|---|---|---|---|
| `bg` | Clotted Cream | `#EEE2CB` | 238, 226, 203 | Page background |
| `surface` | Light Cream | `#F6EFE1` | 246, 239, 225 | Cards, panels |
| `surface-2` | Sand | `#E8DCC3` | 232, 220, 195 | Secondary panels, pills |
| `line` | Dark Cream | `#DCCBAA` | 220, 203, 170 | Borders, dividers |
| `primary` | Spruce Velvet | `#1B4532` | 27, 69, 50 | Buttons, tags, icons, links, diagrams |
| `ink` | Deep Spruce | `#10281D` | 16, 40, 29 | Headlines |
| `text` | Spruce Grey | `#33403A` | 51, 64, 58 | Body text |
| `muted` | Warm Grey | `#6E6A5C` | 110, 106, 92 | Captions, notes, sources |
| `primary-tint` | Spruce Tint | `#D8E0D2` | 216, 224, 210 | Icon boxes, soft highlights |
| `accent` | Heirloom Tomato | `#EE4129` | 238, 65, 41 | Dart, "i" dot, HOT tags, alerts |
| `accent-text` | Deep Tomato | `#C9331C` | 201, 51, 28 | Accent words in headlines, red text |
| `accent-tint` | Tomato Tint | `#F6CDBD` | 246, 205, 189 | Soft warning backgrounds, WARM tags |

### Dark mode

| Token | Name | Hex | RGB | Use |
|---|---|---|---|---|
| `bg` | Spruce Black | `#0A120E` | 10, 18, 14 | Page background |
| `surface` | Night Spruce | `#111D17` | 17, 29, 23 | Cards, panels |
| `surface-2` | Forest Night | `#16241C` | 22, 36, 28 | Secondary panels, pills |
| `line` | Deep Moss | `#23362B` | 35, 54, 43 | Borders, dividers |
| `primary` | Neon Spruce | `#2FD07A` | 47, 208, 122 | Highlights, buttons, tags, icons, links, diagrams |
| `primary-deep` | Deep Neon | `#22A862` | 34, 168, 98 | Pressed states, secondary highlights |
| `ink` | Clotted Cream | `#EEE2CB` | 238, 226, 203 | Headlines |
| `text` | Cream Grey | `#CFC8B8` | 207, 200, 184 | Body text |
| `muted` | Sage Grey | `#97A093` | 151, 160, 147 | Captions, notes, sources |
| `accent` | Heirloom Tomato | `#EE4129` | 238, 65, 41 | Dart, "i" dot, HOT tags, alerts |
| `accent-deep` | Deep Tomato | `#C9331C` | 201, 51, 28 | Pressed states, dart shade |

### Balance: 60 / 30 / 10

| Share | Light mode | Dark mode |
|---|---|---|
| 60% | Cream backgrounds and surfaces | Spruce black backgrounds and surfaces |
| 30% | Spruce (text, buttons, diagrams) | Cream text, with neon spruce highlights |
| 10% | Tomato (accents only) | Tomato (accents only) |

Keep tomato rare. It works because it's the one hot colour on the page.

### Status colours

| Status | Light mode | Dark mode |
|---|---|---|
| Hot / urgent | Tomato `#EE4129`, white text | Tomato `#EE4129`, white text |
| Warm | Tomato Tint `#F6CDBD`, Deep Tomato text | Tomato Tint `#F6CDBD`, Deep Tomato text |
| Cold | Spruce Tint `#D8E0D2`, Spruce text | Deep Moss `#23362B`, Cream text |
| Success / done | Spruce `#1B4532` | Neon Spruce `#2FD07A` |

### Contrast rules

- **Light mode:**
  - Body text is Spruce Grey or Deep Spruce on cream.
  - Tomato `#EE4129` is only for large text (headlines) or shapes. Small red text uses Deep Tomato `#C9331C`.
- **Dark mode:**
  - Body text is Cream Grey on Spruce Black.
  - Neon Spruce on Spruce Black is fine for any size.
- **Filled buttons:**
  - Light mode: Spruce fill with Light Cream text.
  - Dark mode: Neon Spruce fill with Spruce Black text.
- **No gradients behind text.** Some PDF viewers draw them wrong. Use solid fills.

---

## 4. Headlines and highlights

- Each big headline has one highlighted phrase: the part that carries the promise.
  - Light mode: the phrase is Deep Tomato, the rest Deep Spruce.
  - Dark mode: the phrase is Neon Spruce, the rest Cream.
- Small section labels ("eyebrows") sit above headlines in the primary colour, with a filled number badge (for example `01`).

---

## 5. Supporting graphics

- **Background texture:** a faint dot grid (primary colour at 8% opacity, about 36 px apart), plus large thin target rings as a decorative motif at 10% opacity.
- **Cards:** rounded corners (about 22 px), a 2 px border in `line`, and no heavy shadows.
- **Icons:** thin line icons (2 px stroke, round ends, Lucide style) in the primary colour, inside a rounded `primary-tint` box. No emojis.
- **Diagrams:** boxes in `surface` with `line` borders, primary-colour arrows. The final "result" box is filled with the primary colour.
- **Charts and data:** primary colour for good results, tomato for bad results or "stop" signals.
- **Example data:** always fictional names and numbers, in dollars (`$`), with country-neutral names.

---

## 6. Typography

**Not decided yet.**

Current working fonts, used in the video and guides until a final choice:

| Role | Working font |
|---|---|
| Wordmark and headlines | Inter Display, Black (900) and ExtraBold (800) |
| Body text | Inter, Regular (400) to Semibold (600) |

The wordmark in the logo files is converted to outlines, so it won't change when the brand font is chosen.

To decide: brand headline font, body font, and a monospace font for numbers or code (optional).

---

## 7. Voice (short)

- Simple English. Short sentences, active voice, everyday words.
- Talk to the reader as "you". Talk about outcomes (sales, speed, buyers), not features.
- Confident, not loud. No hype words, no emojis in product material.
- Say what Dartit is **not** when it helps: "Not a chatbot. It makes your team faster."

---

## 8. Quick reference

```
LIGHT                          DARK
bg         #EEE2CB             bg         #0A120E
surface    #F6EFE1             surface    #111D17
line       #DCCBAA             line       #23362B
primary    #1B4532             primary    #2FD07A
ink        #10281D             ink        #EEE2CB
text       #33403A             text       #CFC8B8
muted      #6E6A5C             muted      #97A093
accent     #EE4129             accent     #EE4129
accent-txt #C9331C             accent-dp  #C9331C
```
