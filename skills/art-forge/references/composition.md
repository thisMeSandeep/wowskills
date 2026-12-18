# Composition and art direction

Decide the picture before writing JSON. Make each decision below explicitly, because the renderer will faithfully draw a weak plan.

## 1. Read the brief into decisions

| Decide | Questions | Defaults when the brief is silent |
| --- | --- | --- |
| Use and size | Where will it be seen? Is text going on it? | See the size table below. |
| Subject and focal point | What is the one thing the eye lands on first? | A light source or the single highest-contrast shape. |
| Mood and time | Calm, epic, eerie or playful? Dawn, noon, dusk or night? | Pick a time of day: it sets the palette ([palettes](palettes.md)). |
| Style | Flat landscape, grainy poster, synthwave, geometric, cosmic, night city, pixel art, mist? | See [styles](styles.md). |
| Depth plan | How many planes: far, middle, near, frame? | 3–5 planes for landscapes, 1–2 for flat graphic work. |

| Use | Canvas | Notes |
| --- | --- | --- |
| Album or podcast cover | 3000×3000 (or 1500×1500 for drafts) | Must read at 60 px: one bold shape and strong value contrast. |
| Desktop wallpaper | 3840×2160 or 2560×1440 | Keep the centre calm where windows sit; the detail goes to the edges and the horizon. |
| Phone wallpaper | 1179×2556 or 1080×2340 | Keep the top 15% quiet for the clock and the bottom 10% for the dock. Put the focal point at about y 0.55–0.7. |
| Poster or print | 2:3 portrait, e.g. 3000×4500 at 300 dpi is 10×15 in | Leave a margin of 4–6%. Reserve a band for the title. |
| Social square or portrait | 1080×1080, 1080×1350 | Bold and simple. |
| Link preview or blog header | 1200×630, 1600×900 | Wide; place the subject off-centre and leave space for text. |
| Pixel art | 320×180 at scale 6, 256×256 at scale 4 | Simplify the silhouettes; set a `palette`. |

## 2. Structure: values first

Most images that read well group into **three to five value masses**. Value means lightness, not hue.

- Assign each plane a value: the sky lightest (or darkest at night), distant hills next, then middle, then the darkest foreground. This order is **aerial perspective**. Each step toward the viewer is darker, more saturated and more contrasty, and each step back moves toward the sky colour.
- Generate the depth colours instead of guessing: `node scripts/palette.mjs ramp NEAR_COLOR SKY_COLOR 5` gives evenly spaced planes, nearest first.
- Keep at least 0.05 OKLab difference between adjacent silhouettes (the renderer warns below 0.03). Check a pair with `palette.mjs contrast A B`.
- Reserve the highest contrast for the focal point: the lightest light against the darkest dark, in one place only.
- Squint test: if the image held at arm's length shows only two flat greys, push the darks darker and the light source lighter.

## 3. Placement

- Put the focal point on a third or golden line (`inspect.mjs view --grid thirds`), not dead centre, unless the composition is deliberately symmetric (a synthwave sun, an icon, a mandala).
- Put the horizon at about one third or two thirds of the height, never exactly half, unless the image is a mirrored reflection study.
- Let the silhouettes lead toward the focal point: valleys that open under the sun, ridges that slope into it, a road, a river, a diagonal.
- Frame with a dark near shape on one side (a foreground ridge, a tree, a pier) and keep the other side open.
- Use odd numbers of things: 1 sun, 3 or 5 birds, 3 hills.
- Vary interval and size. Equal spacing and equal sizes look mechanical, so make one element dominant, one secondary and the rest small.

## 4. Avoid tangents

A tangent is two edges that just touch: a sun resting exactly on a ridge, two circles kissing, a shape grazing the frame. It reads as an accident and flattens depth. Either overlap clearly (a sun sunk about a third behind a ridge) or leave clear space. The renderer flags many of these. Also avoid:

- crests that run parallel and close together (they merge into one silhouette)
- a peak exactly under the middle of the sun (offset it, or make the sun the gap between peaks)
- subjects cropped by a sliver at the edge: keep them in, or crop them boldly

## 5. Light

- Choose one light source and make everything agree with it. Put the glow (`glow`) behind the source, and the brightest sky values and the lake's glitter path (`lake.x`) in line with it.
- Backlit scenes (sun behind the mountains) become silhouettes: dark, simple shapes with a bright rim of sky. Haze between planes sells the depth.
- At night, the lights are the warm accents: windows, lamps, the moon. Keep everything else cool and dark.

## 6. Space for typography

The renderer has no text. When text will be added later:

- Plan where it goes and keep that area low in contrast and low in detail. Declare it as `reserve` so the renderer warns if it is busy.
- Common slots: the top band (posters and covers), a lower-left block (headers), the open sky.
- Make sure text will contrast with the reserved area. `palette.mjs contrast` reports the WCAG ratio between a text colour and the area's main colour.

## 7. Texture and finish

- Add `grain` 0.12–0.3 for print and poster character. A little hides gradient banding and makes flat colour feel physical. Use 0 for icons, UI art and crisp vector looks.
- Add `vignette` 0.3–0.5 to keep the eye in from the corners on posters and wallpapers. Skip it for flat graphic work.
- Use soft-light patterns at low opacity, clipped to a shape, to give it subtle banding without changing its value.

## 8. Review loop

After every render:

1. Read the `warnings` and fix each one, or decide it is intended and say so.
2. View it small: `node scripts/inspect.mjs view art.png thumb.png --size 256`. Is the focal point obvious? Are there three or more value groups?
3. View it large and cropped at the focal point and at any edge that matters: `--crop 0.4,0.3,0.7,0.6`. Look for jaggies, accidental touches and seams.
4. Check placement: `--grid thirds`.
5. Get the numbers with `inspect.mjs stats art.png`. The lightness p5–p95 spread should be at least 0.4 for punchy work. `brightest` should sit at your focal point.
6. For random structure (ridges, trees, clouds), compare seeds: `node scripts/variants.mjs scene.json sheet.png --count 6`, or `--layer N` to vary one layer only. Copy the chosen seed into the scene.
7. Compare revisions side by side: `inspect.mjs sheet compare.png v1.png v2.png`.

## Series

For a set (album singles, a wallpaper pack, chapter art):

- Fix the shared elements: the canvas, the palette family, the grain, the horizon height and the light direction.
- Vary one or two things deliberately per piece: the time of day, the subject, the dominant hue, the mirrored composition.
- Lay out the finished series with `inspect.mjs sheet` and check that it reads as a family.
