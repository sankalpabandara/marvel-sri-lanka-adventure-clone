# Master plan

1. Capture the live state (screens, errors, overflow) before touching anything.
2. Write the design system first, so each section is built against one set of rules.
3. Replace the three stacked stylesheets with one ordered stylesheet written against the real markup, instead of adding a fourth override layer. Keep every id and class that JavaScript reads.
4. Keep the working scripts (`adventures.js`, `reference.js`, `xmas.js`) and edit them in place. Replace the decorative `upgrade.js` with a small `ui.js`.
5. Rebuild sections top to bottom: header, hero, trust line, trending rail and filters, map and places, film, how it works, why, trip, shop, reviews, partners and training, footer, phone dock.
6. Rewrite brand copy in the markup and in script-generated labels. Leave reviews, names, partner identities, contact details and statistics as they are.
7. Test with Playwright in Chrome: functional checks, viewport matrix, axe, lab performance, Christmas and plain mode.
8. Push a branch and open a PR. No merge, no deploy without the owner's OK.
