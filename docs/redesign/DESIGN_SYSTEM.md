# Marvel Expedition design system

## Idea

The site should read like a field journal from a crew that works on rivers and waterfalls: big honest photographs, confident condensed headlines, plain readable text, and controls that look like kit rather than app chrome. The one shape the brand already owns is the **slant** from the hero panels (a cut edge, like a rope line across a cliff). It is reused, sparingly, for the primary action and the active state of filters. Nothing else gets a decorative frame.

## Colour

| Token | Value | Use |
|---|---|---|
| `--night` | `#0a111c` | Page surface (unchanged brand navy) |
| `--deep` | `#060a12` | Header, footer, film chapter: a tone darker so sections separate without lines |
| `--ridge` | `#111b28` | Raised surfaces that need one (map panel, menus, dock) |
| `--line` | `rgb(255 255 255 / .12)` | Hairlines, only where they group or bound something |
| `--text` | `#f2f4ef` | Main text (slightly warm, less glare than pure white) |
| `--text-2` | `#b6c2cd` | Supporting text (7.9:1 on night) |
| `--text-3` | `#8797a8` | Labels, counts (4.9:1 on night) |
| `--cyan` | `#12b3d3` | The brand accent: primary action, active state, focus |
| `--cyan-ink` | `#7fe3f3` | Cyan for text on dark (links) |
| `--amber` | `#ffbf00` | Rare: star ratings and small eyebrow marks only |

No gradients except where a photograph needs a readable floor for text (hero panels, trip banner). No glows.

## Type

- Display: **Barlow Condensed** 700/800. Used for the hero panel titles, adventure names and section headlines. Section headlines are sentence case at large size; uppercase is kept for adventure names, where it reads like a route sign.
- Text: **DM Sans** 400/500/600/700. Body 1rem/1.6, supporting copy capped at 60ch.
- Eyebrows: DM Sans 600, .74rem, .16em tracking, uppercase, `--text-3` with a short amber rule before them. Used once per section at most, and dropped where the headline is enough.
- Scale (desktop, then fluid down): hero titles 3.2rem, section h2 clamp(2.4rem to 4rem), h3 1.25rem DM Sans 600.

## Shape and hierarchy

| Element | Treatment |
|---|---|
| Primary action | Solid cyan, dark text, square corners with the right edge cut on the slant (`clip-path`). One per section at most |
| Secondary action | Text link, 600 weight, arrow, underline that grows on hover |
| Filters (activities, shop) | Typographic index: plain words with small counts, a single cyan bar that slides under the active word. No frames |
| Map filters | List rows with a dot; active row gets a cyan edge |
| Inputs and selects | Keep a 1px boundary and 3px radius: they must look typeable |
| Photographs | Near-square corners (2px), no border, no shadow |
| Menus and sheets | `--ridge` surface, 1px line, 6px radius: contained because they float |
| Icon buttons | 44px hit area; map tools join into one column like real map controls |

## Layout

- Content width 1320px, gutter `clamp(20px, 4.6vw, 88px)` (vw via `--vw` because of page scaling).
- Each section has its own composition: rail (trending), map with side panel, wide film chapter, horizontal timeline, two-column editorial list, full-bleed photo banner, catalogue, quote carousel, logo rows, footer.
- Breakpoints: 1090 (header wraps), 900 (two columns become one), 650 (phone: bottom dock, stacked map).

## Motion

| Kind | Kept | Rule |
|---|---|---|
| Functional feedback | Filter bar slide, button hover, focus | 180 to 260ms, `--ease` |
| State transition | Hero collection change, review slide | Existing timings |
| Cinematic | Hero film, panel image zoom on hover | Slow, transform only |
| Seasonal | Christmas cap drop (500ms), snow | Isolated in `xmas.css`/`xmas.js` |
| Removed | Card tilt, cursor glow, cart fill, sign-in glow, word-by-word headings, scroll progress bar, count-up, dock pill bounce, touch logo pulses, marquee belts | Decoration without purpose |

Reveal on scroll is one gentle fade for whole sections, added only by JS (content is visible if JS fails) and off with reduced motion.

## Examples

- Activity filter: `All 8  Abseiling 2  Rope jumping 1 ...` with the cyan bar under the chosen word.
- Primary: `[ Book now  ]/` with the slanted right edge.
- Secondary: `Find your adventure →`.
