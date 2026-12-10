# Regression tests

Scripts are in `docs/redesign/tests/`. They need `playwright-core` (and `axe-core` for `a11y.js`), Google Chrome at the default Windows path, and the site served on `http://localhost:8080` (for example `npx http-server . -p 8080 -c-1`).

| Script | What it does |
|---|---|
| `func.js [xmas or plain]` | 44 functional checks, desktop 1440 and phone 390 |
| `shoot.js <out> [xmas or plain or both] [widths]` | Fold and full-page screenshots for the 9-viewport matrix, console errors, failed requests, horizontal overflow |
| `sect.js <out> <w> <h> <mode> <selectors>` | Screenshots of single sections |
| `a11y.js` | axe-core (WCAG 2 A/AA, 2.1 AA, 2.2 AA, best practice) at 1440 and 390, plus the heading outline |
| `perf.js` | Lab LCP, CLS and transfer size, desktop unthrottled and phone with 4x CPU and network throttling |

## Results on the redesign branch (10 Dec 2026, local Chrome)

- `func.js xmas`: 44/44 pass. `func.js plain`: 44/44 pass.
- `shoot.js both`: 0 console errors, 0 failed requests, 0 px horizontal overflow at 360, 390, 430, 768, 1024, 1366, 1440, 1920, 2560 in both modes (after fixing an 18px overflow at 1024 caused by the destination card).
- `a11y.js`: one serious finding (footer credit link not distinguishable from text) fixed by underlining it; 0 violations after the fix at both widths. Heading order: one h1, h2 per section, h3 inside.
- `perf.js` (lab, not field data): desktop LCP 684 ms, CLS 0. Phone with throttling: LCP 1364 ms, CLS 0. LCP element is the hero film poster. Transfer is about 4.5 MB, almost all of it the hero video, which was already `preload="auto"` before the redesign. INP was not measured.
- Christmas: cap animation runs for 500 ms when the pointer enters the cap at 1440 (zoom 1) and 1920 (zoom 1.25); snow canvas has `pointer-events:none`.

## Baseline (main at 3ec27ee) for comparison

0 console errors, 0 failed requests, 0 px overflow at all widths. Full-page captures were partly blank because of `content-visibility:auto` (removed in the redesign).

## Not tested

- External pages on new.themarvelsrilanka.com, WhatsApp, Google reviews page (links checked for presence only).
- Safari, Firefox and real phones.
- Screen reader walkthrough (only automated checks and keyboard paths above).
