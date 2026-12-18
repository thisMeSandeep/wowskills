# Style cards

Each card gives the look in one line, the settings and layers that make it, the usual mistakes, and the example to start from. Read only the card you need. Colours are in [palettes](palettes.md) and subjects in [recipes](recipes.md).

## Layered landscape (flat illustration)
- **Look:** 4–7 overlapping silhouettes, graded from atmospheric to dark, under a big simple sun or moon.
- **Settings:** `grain` 0.15–0.3, square or 16:9.
- **Layers:** glow, sun orb, birds (3–7), ridges from far to near with `trees` growing toward the front (0.02 → 0.25), and a final frame ridge that crops off-canvas (profile values above 1).
- **Pitfalls:** ridges in similar values (use `ramp`), crests running together, a sun grazing a crest, every ridge the same height.
- **Start from:** `assets/ember.json` (square), `assets/stillwater.json` (wide, with a lake).

## Mist and atmosphere
- **Look:** low contrast at the back, high at the front. Fog separates the planes.
- **Settings:** `interpolate` `"oklab"`, `grain` about 0.12, a pale sky.
- **Layers:** a `haze` with `wisps` after each ridge, centred near the next ridge's base, at opacity 0.6–0.85. Use `forest: "round"` on one plane for variety. A pale sun with a soft glow.
- **Pitfalls:** too much haze flattens everything, so keep the foreground clear of it. The sun gets lost in its own glow, so lower the glow's opacity.
- **Start from:** `assets/mistwood.json`.

## Night city
- **Look:** cool dark blues and violets, warm windows as the only warm notes, water reflections.
- **Settings:** `vignette` 0.3–0.4, `grain` about 0.15.
- **Layers:** a starfield (faded toward the horizon), moon and halo, a far `skyline` (lighter, `windows` 0.1), haze, a near `skyline` (dark, `windows` 0.3, warm `light`), a `lake` with `reflect` 0.5, and foreground props (pier, lamp glow).
- **Pitfalls:** too many lit windows (keep it under about 40%), windows the same colour as the moon, no value step between the two skyline rows.
- **Start from:** `assets/harbor.json`.

## Synthwave and retro
- **Look:** a gradient dusk sky, a striped sun, neon magenta and cyan, a perspective grid floor.
- **Settings:** `grain` about 0.12, `vignette` about 0.45, 16:9.
- **Layers:** stars, a big glow, a sun cut by horizontal rects, two purple ridges, a dark floor rect, a horizon `haze` with `blend: "screen"`, and grid lines from a generator script.
- **Pitfalls:** stripes hidden behind the mountains (raise the sun), grid lines too thick near the horizon, too many hues. Stay with magenta, orange and violet.
- **Start from:** `assets/retro.json`.

## Geometric (Bauhaus, Swiss, mid-century)
- **Look:** primary shapes on a grid, flat colour on paper, one bold diagonal, an asymmetric balance.
- **Settings:** `grain` 0.1–0.15, a paper `background`, portrait 3:4 or 2:3, `reserve` a title band.
- **Layers:** rects, half-discs (`arc` [180, 360]), quarter wedges (`arc` plus `wedge`), rings (`stroke`), and `pattern` stripes or dots clipped to shapes. Line up edges with a shared margin (for example x 0.08 and 0.92).
- **Pitfalls:** shapes that almost touch (overlap them or leave a gutter), too many colours (4 plus ink), elements spaced evenly with no dominant mass.
- **Start from:** `assets/bauhaus.json`.

## Risograph and print
- **Look:** two or three spot inks that overprint, with grain and slight misregistration.
- **Settings:** a paper background like `#f4efe4`, `grain` 0.25–0.35, and only ink colours from the riso palette.
- **Layers:** draw each ink as its own shapes with `blend: "multiply"` so overlaps make a third colour. Use `pattern` halftone for tones, with `gradient` controlling dot size. For misregistration, duplicate a shape in a second ink, offset by 0.002–0.004.
- **Pitfalls:** normal blending (the overlaps lose their colour), using more than three inks.

## Cosmic
- **Look:** deep navy, a glowing planet or eclipse, a starfield, a nebula.
- **Settings:** `vignette` about 0.5, `grain` about 0.15, a portrait poster.
- **Layers:** a nebula (`clouds`, softness 0.9, screen), a Milky Way (tilted `haze` plus banded `stars`), field stars, a planet glow, ring arcs split around the planet, and a crescent made with `cut`. An eclipse is a dark orb over a bright orb slightly offset.
- **Pitfalls:** rings cropped by the frame, orbs nearly touching, a starfield so dense it competes with the subject.
- **Start from:** `assets/ringed.json`, `assets/transit.json` (abstract eclipse and waves).

## Pixel art
- **Look:** a low-resolution canvas, hard edges, a limited palette, optional dithering.
- **Settings:** a small canvas with `scale` (320×180 at ×6, 256×144 at ×5), a `palette` of 8–16 colours, `dither` 0–0.7. Anti-aliasing turns off automatically above scale 1.
- **Layers:** the same as the landscape card, with simpler profiles and fewer, bigger features. Use `size`s that resolve to at least 1–2 logical pixels. Rain at opacity 0.15 works well.
- **Pitfalls:** detail smaller than a pixel turns to noise, the palette misses the darkest or brightest tone, and dithering the flat foreground (pick foreground colours that are in the palette exactly).
- **Start from:** `assets/rain.json`, then add a `palette`.

## Minimal and zen
- **Look:** one subject, vast negative space, two or three values.
- **Settings:** `grain` 0.1–0.2, a soft two-stop sky.
- **Layers:** one sun or moon, one low ridge or a single smooth hill, perhaps one tree, figure or boat as the accent. Everything else is empty.
- **Pitfalls:** filling the space. If you are tempted to add something, make the existing element bigger or quieter instead.

## Abstract and wallpaper patterns
- **Look:** a repeating or flowing structure for backgrounds, covers and UI.
- **Settings:** `grain` 0 for crisp screen use, 0.1 for print. Consider `interpolate` `"oklab"` for duotone gradients.
- **Layers:** `waves` with many paths and a gradient `color`. `pattern` kinds (`rings` behind a disc, `grid` with a soft `fade`, `dots` with a halftone `gradient`). Large overlapping orbs with `blend` multiply or screen for duotone overlaps. A `rect` gradient background at an angle.
- **Pitfalls:** uniform texture with no focal area (add one large shape or a glow), moiré from spacing near the pixel size (keep `spacing` at 0.006 or more at 1080p).
- **Start from:** `assets/transit.json` (wave rhythm).
