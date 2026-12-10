# Christmas logo rebuild (work in progress)

Findings (from stills of the user's video + pixel inspection of the assets):
- `wordmark-xmas-base.webp`: the L top (x1244-1320, y265-~370) and E top-right (x1120-1219, y265-~306)
  were refilled as hard-edged flat rectangles (no antialiasing, no dark keyline), the L patch is ~2px
  narrower than the real stem (real edges ~1241.5 / 1322.5), and it has small square notches (~1215,275 and ~1250,306).
- `wordmark-xmas-cap.webp`: letter edge keylines are baked into the cap as vertical dark slivers
  (x~1220, ~1242, ~1322) and the fur bottom is cut flat/square along letter edges (y~263 at x1100-1125,
  notch at the L right edge). These move with the cap when it lifts = the "L chunk" in the video.
- `xmas.js`: cap "pop" animation is 1000ms (requirement: 500ms), no reduced-motion-safe handling beyond skipping.

Approach:
- `fix_base.py`: rebuild E/L tops from clean edge profiles (top keyline from E columns 1060-1085,
  stem profile from L rows 420-490). Output looked clean.
- `fix_cap.py`: rebuild cap fur bottom (composite pixels over letters, interpolate across keylines,
  smooth feathered silhouette, synthesize fur behind the L), plus a "front" overlay (L stem below the
  fur front edge) drawn above the cap at rest so the at-rest look matches the supplied art.
  Known bug: vertical-edge interpolation indexes x-1 at X0 (IndexError) - clamp segment ends.
- Paths in scripts point at /tmp/an; adjust when running locally. Needs numpy, pillow, scipy.
