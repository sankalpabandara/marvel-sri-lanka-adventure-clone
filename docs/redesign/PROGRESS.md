# Progress (authoritative record)

Branch: `redesign/expedition`, based on `main` at `3ec27ee`. Not deployed. Nothing pushed to `main`.

## Phase status

| Phase | State | Verified by |
|---|---|---|
| 01 Discovery and baseline | PASSED | Baseline captures at 9 viewports x 2 modes; `VISUAL_AUDIT.md` |
| 02 Design DNA | PASSED | `DESIGN_SYSTEM.md` |
| 03 CSS architecture | PASSED | `style.css` + `reference.css` + `upgrade.css` (110 KB, 99 `!important`) replaced by `site.css` (42 KB, 1 `!important`, inside the reduced-motion rule). All 44 functional checks pass |
| 04 Activity filters | PASSED | Checks: every category, single pressed state, bar aligned to the chosen word, no border/background/radius on buttons, 44px targets, keyboard Tab + Enter, phone reachability |
| 05 Header and hero | PASSED | About menu keyboard/Escape/not clipped, currency, hero collection advance, Christmas cap drop 500ms at 1440 and 1920 |
| 06 Discovery and map | PASSED | 7 markers, attribution, filter, search, empty state + reset, fullscreen + Escape, zoom, destination picker |
| 07 Adventure film | PASSED | `preload="none"` kept, play button starts playback, native controls kept |
| 08 Copy | PASSED | `COPY_INVENTORY.md`; 25 reviews byte-for-byte unchanged (only wrapper markup changed) |
| 09 Info sections | PASSED | Visual review at 1440/768/390 |
| 10 Shop, reviews, partners, community | PASSED | Shop filter, review next/prev/pause/read-more, partner and training links, form validation; honest form note |
| 11 Mobile | PASSED | 0 px horizontal overflow at all 9 widths in both modes; dock, About sheet, filters, map vs dock overlap checks |
| 12 Motion and Christmas | PASSED | Decorative motion removed (see `CHANGELOG.md`); snow `pointer-events:none`, z-index under header; plain mode has no seasonal layers |
| 13 QA | PASSED (with limits) | axe-core WCAG 2.2 AA + best practice: 0 violations after one fix; lab LCP/CLS measured; see `REGRESSION_TESTS.md` |
| 14 Critique and polish | PASSED | `FINAL_REPORT.md` |

## Files modified

- `index.html` (markup and copy), `adventures.js`, `reference.js`
- Added `site.css`, `ui.js`, `docs/redesign/*`
- Removed `style.css`, `reference.css`, `upgrade.css`, `upgrade.js`
- Untouched: `xmas.css`, `xmas.js`, all assets

## Decisions

- Kept the static architecture and the desktop page-scale script (screens wider than 1600 get the 1600 composition scaled, changed from 1440 in the size pass; new CSS uses `--vw`/`--vh`).
- Filters: Direction A (editorial index with a sliding bar) chosen. B (route line) added a decorative line that fights the photo rail; C (rail inside the hero) would crowd the hero carousel that already exists.
- Partners and training bodies merged into one section with two clearly separate groups; auto-scrolling belts removed (they hid logos and moved without purpose).
- Giveaway pop-up removed from the hero; the giveaway is mentioned once in the community block. Needs owner confirmation (see report).
- Community form kept, but it now says plainly that it only opens the WhatsApp channel. No fake success message.

## Known limitations / unresolved

- Statistics and "100% safety record" kept as written; owner should confirm wording.
- Community form has no backend (pre-existing).
- External pages on new.themarvelsrilanka.com were not opened or tested.
- Real-device testing (iOS Safari, Android Chrome) not done; Chrome desktop emulation only.

## Next task

Size pass done (see CHANGELOG). Owner review of the PR; merge and deploy only on the owner's OK.
