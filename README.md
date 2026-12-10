# Marvel Sri Lanka Adventure – UI/UX Clone

Static clone of the Marvel Sri Lanka Adventure preview site, built to reference its UI/UX
(hero film, experiences section, adventure cards, trip map, reference/gear sections).

## Run locally

    python -m http.server 8080

then open http://localhost:8080/#experiences

## Structure

- index.html – page markup and copy
- site.css – all permanent styles (tokens, sections, phone layout, motion)
- adventures.js – adventure data, hero carousel, trending rail and filters, places picker, film button, shop filter
- reference.js – currency, About menu, reviews, partners, map
- ui.js – header state, back to top, section reveal, filter bar, phone dock
- xmas.css, xmas.js – December only (or ?xmas=1): Christmas logo and snow
- assets/ – images, video, fonts, Leaflet/MapLibre map libs
- docs/redesign/ – design system, audit, test scripts and reports (not used by the page)

Deployable as-is on GitHub Pages / Netlify / any static host.
