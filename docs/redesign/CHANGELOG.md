# Changelog: Marvel Expedition redesign

## Architecture
- One stylesheet, `site.css`, ordered tokens, foundation, shared parts, page sections top to bottom, tablet, phone, motion. Replaces `style.css`, `reference.css` and `upgrade.css` (including an unreachable light theme, a glassmorphism layer and a "speed pass" that undid earlier layers).
- `ui.js` replaces `upgrade.js`: header state, back to top, one section reveal (script-added, so content shows if it fails), filter bar, honest form status, desktop wordmark light, phone dock and its sheet.
- `content-visibility:auto` removed (sections painted late while scrolling).

## Look
- Primary action: cyan with the hero's slanted cut on the right edge. Secondary actions are words with an arrow.
- Activity and shop filters: typographic index with counts and one sliding cyan bar. No capsules.
- Header: solid, no gradient pill, no pointer glow, no cart fill; hairline appears once the page scrolls.
- Hero: kept film, wordmark, slanted panels; giveaway pop-up removed; icon chips unframed.
- Trust line: one row with a label and hairlines, no count-up.
- Trending: photo first, text under the photo, no dark gradient over the images, no tilt.
- Map: one side panel with a list (desktop) or a scrolling row (phone); joined map tools; failure and empty states explain what to do.
- Places: no longer hidden in a collapsed details element.
- Film: wide frame, heading and copy as a title card, small play mark at the lower left, no glass capsule.
- How it works: a single line with three stops. Why: an editorial list beside a sticky intro. Trip: full-bleed photo with plain text instead of tag pills.
- Shop: image-led catalogue, no frames or boxed buttons. Reviews: quote columns, long reviews clamped with a "Read the full review" button. Partners and training: static logo rows in two clearly labelled groups.
- Phone: flat bottom dock with a small active bar; About opens a sheet that now also holds Daily activities (previously only in the header nav).

## Motion removed
Card tilt and cursor glow, cart proximity fill, sign-in glow, hero button pulse and shine, word-by-word headings, scroll progress bar, stats count-up, dock pill slide and tap bounce, touch logo pulses on phones, footer per-block reveals, partner marquees, giveaway pop-up.

## Kept
Hero carousel transitions, review carousel with pause, map location tour with pause, desktop wordmark figure light, all Christmas features (cap, 500 ms drop, shine, snow, greeting), desktop page scaling.

## Size pass (owner feedback: sections read too large)
- Section spacing, headings, body text, cards, map, film, shop, reviews, partners and footer brought down about one step; the page is about 18% shorter at 1440.
- Content column 1280px; header, trust line and film now line up with it.
- Desktop page scale now starts at 1600 x 800 instead of 1440 x 720, so a 1920 screen is scaled 1.2x instead of 1.33x.
- Re-verified: 44/44 functional checks in both modes, 0 overflow at 9 widths, axe clean, cap drop 500 ms at 1920 and 2560.
