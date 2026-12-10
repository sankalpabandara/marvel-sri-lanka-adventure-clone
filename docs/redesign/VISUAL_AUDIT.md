# Visual audit (Phase 01 baseline)

Baseline: `main` at `3ec27ee` (PR 1 and PR 2 merged), served locally with a static server and captured with Playwright (Chrome) at 360, 390, 430, 768, 1024, 1366, 1440, 1920 and 2560 px wide, in Christmas mode (`?xmas=1`) and plain mode (month forced to June).

## Baseline health

| Check | Result |
|---|---|
| Console errors | None at any viewport, either mode |
| Failed requests / 4xx | None (map tiles and video excluded from the check: external or streamed) |
| Horizontal overflow | 0 px at every viewport |
| Full-page screenshots | Lower half renders blank in Chrome full-page capture. Cause: `content-visibility:auto` in `upgrade.css` ("speed pass") skips painting off-screen sections. Real scrolling is fine; it is a capture artefact, but it also means sections paint late while scrolling fast. |

## Architecture found

- Static HTML/CSS/JS, GitHub Pages, relative paths. No build step.
- Stylesheets load in this order: `assets/fonts.css`, `style.css` (164 lines), `reference.css` (304), `upgrade.css` (721, 68 KB), then `xmas.css` (injected in December or with `?xmas=1`).
- `upgrade.css` is an override layer on top of the other two: 97 `!important` declarations, a full light theme that can never show (the head script clears the saved theme and there is no toggle in the markup), a glassmorphism layer, a "mix" layer, then a "speed pass" that undoes parts of the earlier layers.
- Breakpoints disagree: 960, 900, 760, 730, 650, 640, 480, 375, 360 px.
- Scripts: `adventures.js` (data, hero carousel, adventure rail, filters, destination picker, film button, gear filter, dock state), `reference.js` (currency, About menu, review carousel, partner belt, map), `upgrade.js` (decoration: scroll bar, tilt and glow on cards, cart proximity fill, sign-in glow, word-by-word headings, giveaway pop-up, dock pill, touch logo pulses, dead light-theme code), `xmas.js` (Christmas logo and snow).
- Page scaling: an inline head script sets `zoom` on `<html>` so every desktop screen at or above 1440 x 720 renders the 1440 px design scaled up, and exposes `--vw`, `--vh` and `window.pageZoom`. Purpose (agreed in the Christmas thread): large monitors get the same composition instead of a stretched one. It is skipped on touch screens and leaves browser zoom alone. JS that measures pixels already divides by `pageZoom`. Decision: keep it; new CSS uses `--vw`/`--vh` instead of raw `vw`/`vh`.

## Component inventory

| Component | Originality | Function | Problems | Priority |
|---|---|---|---|---|
| Header | Low | High | Gradient pill sign-in with pointer glow, pill currency select, cart proximity fill, glass blur | High |
| Hero film + wordmark | High (own film, own artwork) | High | Giveaway pop-up covers the collection bar every 12 s | Medium |
| Slanted adventure panels | High | High | Icon chips in framed boxes | Low |
| Stats strip | Medium (own SVG icons) | Medium | Count-up flicker, separate framed columns. "100% safety record" is an absolute claim (flag) | Medium |
| Activity filters | Low | High | Seven pill capsules, white selected capsule | Highest |
| Adventure rail | Medium | High | Dark gradient over every photo, 3D tilt and cursor glow on hover, mobile version boxed with dashed rule | High |
| Map | High (bundled coastline, real places) | High | Filters are 16 framed mini-buttons in two columns; controls are separate rounded tiles | High |
| Explore more places | Low | Medium | Generic dropdown + card hidden in a details element | Medium |
| Adventure film | Medium | High | Centered glowing glass play capsule, rounded frame and shadow | High |
| How it works | Low | Medium | Three identical glass cards | High |
| Why The Marvel | Low | Medium | Four identical icon boxes | High |
| Plan my trip | Medium (own photo) | High | Pill-style tag row, gradient banner | Medium |
| Shop | Medium | Medium | Bordered cards, boxed "View options" button | Medium |
| Reviews | Medium | High | Photo behind each review competes with text; long reviews run long | Medium |
| Partners / certifications | Low | Medium | Two auto-scrolling marquees with side arrows and progress bars; partners and training bodies look identical | Medium |
| Footer + community form | Low | Medium | Form has no backend: inputs have no `name`, the form just opens the WhatsApp channel, yet says "Thanks!" | High (honesty) |
| Mobile dock | Low | High | Floating glass capsule, sliding pill, tap bounce | High |

## Existing defects (pre-redesign, not regressions)

1. Community form shows a thank-you message although nothing typed is sent anywhere.
2. Giveaway pop-up links to the community form, which cannot register anyone.
3. Dead code: light theme (CSS and JS) and `.theme-toggle` handler with no button.
4. `content-visibility:auto` delays painting while scrolling.
5. Mobile header shows the nav row and the bottom dock at the same time on some widths (650 to 730 px use two different rules).
6. Map filter list can show a two-line label in a half-width cell; labels wrap awkwardly at 1024 px.

## Claims to confirm with the owner

- "100% safety record" (stats and Why section): absolute claim, kept as written, needs owner confirmation of wording.
- "9+ years", "15,000+ adventurers", "2,500+ activities": kept as given, not verifiable from this repo.
- "Sign up to win our giveaway": no terms or dates on the page.
