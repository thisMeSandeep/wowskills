# Scene format

A scene is one JSON object. Layers paint back to front: a later layer covers earlier ones. A complete minimal scene:

```json
{
  "width": 900, "height": 600, "seed": 200, "grain": 0.2,
  "background": ["#463457", "#ffb083", "#ffeab7"],
  "layers": [
    {"type": "glow", "x": 0.6, "y": 0.42, "radius": 0.45, "color": "#ffd9a0", "opacity": 0.5},
    {"type": "orb", "x": 0.6, "y": 0.42, "radius": 0.18, "color": "#fff2c5"},
    {"type": "ridge", "profile": [0.5, 0.37, 0.62, 0.49], "color": "#af5360"},
    {"type": "haze", "y": 0.62, "height": 0.12, "color": "#e7a08a", "opacity": 0.6},
    {"type": "ridge", "profile": [0.59, 0.84, 0.6], "color": "#302442", "trees": 0.14}
  ]
}
```

## Units

- **Positions** (`x`, `y`, `points`, `profile`, `area`) are fractions of the canvas from the upper left. X runs right, y runs down. Values from −1 to 2 are allowed, so shapes can be cropped by the frame.
- **Sizes** (`radius`, `rx`, `ry`, `stroke`, `size`, `amplitude`, `gap`, `spacing`, `scale`, `band`, skyline `width`, ridge `trees`) are fractions of the **shorter canvas side**. A radius of 0.25 is a quarter of the short side whatever the aspect ratio.
- **Band heights** (`height` on haze, clouds and skyline) are fractions of the canvas height. Rect `w` and `h` are fractions of the canvas width and height, so `{"x":0,"y":0,"w":1,"h":1}` fills the canvas.
- **Angles** are degrees. `rotate` turns clockwise. On `arc`, 0 is three o'clock and angles increase clockwise, so 90 is the bottom and [180, 360] is the top half.
- **Colours** are quoted six-digit `"#RRGGBB"` strings. Shorthand like `"#fff"` is rejected.

## Canvas fields

| Field | Values | Meaning |
| --- | --- | --- |
| `width`, `height` | required integers 16–8192 | Logical canvas. At most 25,000,000 pixels in total. |
| `seed` | required integer 0–4294967295 | Drives every random choice. The same scene and seed reproduce the image exactly. |
| `background` | required colour, gradient array or `"transparent"` | Gradient stops run top to bottom. `"transparent"` writes an RGBA PNG for stickers, icons and overlays. For a radial or angled background, add a full-canvas `rect` layer with a `gradient`. |
| `layers` | required array | The layers, back to front. |
| `scale` | integer 1–32, default 1 | Enlarges each logical pixel into a block, for pixel art. Output sides must stay within 8192 and the total within 40,000,000 pixels. For 1920×1080 pixel art, try 320×180 at scale 6. |
| `antialias` | boolean | Smooth edges. Defaults to true at scale 1 and false above it, so pixel art stays crisp. |
| `grain` | 0–1, default 0 | Monochrome print texture added at the end. Try 0.12–0.3 for posters and 0 for clean vector work. |
| `vignette` | 0–1, default 0 | Darkens toward the corners. Try 0.3–0.5 to hold the eye in the centre. |
| `palette` | 2–256 colours | Snaps the finished image to these colours (pixel art, screen print, limited-ink looks). |
| `dither` | 0–1, default 0 | Ordered Bayer dithering when `palette` is set, so gradients survive a small palette. Try 0.4–0.7. |
| `interpolate` | `"srgb"` (default) or `"oklab"` | How gradient stops blend. OKLab keeps midpoints clean between distant hues (blue to orange), where sRGB goes grey. |
| `reserve` | `[x0, y0, x1, y1]` or a list of them | Areas to keep quiet for typography. The renderer warns if they come out busy. |
| `title`, `notes` | text | Ignored by the renderer. Record the brief and intent for later revisions. |

## Fields every layer accepts

| Field | Meaning |
| --- | --- |
| `type` | Required. One of the types below. |
| `color` | Required. A colour, or an array of 1–64 evenly spaced gradient stops. |
| `opacity` | 0–1, default 1. |
| `gradient` | Direction of a colour array: `"down"` (default), `"up"`, `"right"`, `"left"`, `"radial"`, or degrees, where 0 is down, 90 is right and 135 runs toward the upper right. |
| `frame` | What the gradient spans. `"shape"` (default) covers the layer's own bounds. `"canvas"` covers the whole canvas, so separate layers share one continuous gradient. `"crest"` is the default for ridge and skyline: it runs down from each column's top edge over one canvas height, so peaks and trees share their crest colour. |
| `fade` | Opacity stops along the same gradient, e.g. `[1, 0]` fades the layer out along `gradient`. Use it on a full `rect` for fog, sky glow or a darkening ground. |
| `blend` | `"normal"` (default), `"multiply"`, `"screen"`, `"overlay"`, `"soft-light"`, `"add"`, `"darken"`, `"lighten"`, `"difference"`. Glow defaults to `"screen"`. Use multiply for shadows and ink overprint, screen or add for light, and soft-light for subtle texture on a shape. |
| `clip` | A shape, or a list of shapes. The layer paints only inside their union. |
| `cut` | A shape, or a list of shapes. The layer paints only outside them. Use it for holes, crescents and gaps. |
| `seed` | This layer's own random stream. By default it derives from the scene seed and the layer's index. Set it to keep a layer's look when reordering, or to repeat an identical silhouette (see snowcaps in the recipes). |
| `name`, `note` | Labels. Warnings quote the name. |

Clip and cut shapes use the geometry fields of `orb`, `ellipse`, `rect` or `polygon` with a `type` and no colour, e.g. `{"type": "orb", "x": 0.5, "y": 0.4, "radius": 0.2}`.

Three types colour differently when `gradient` is not set. `line` spreads its stops along its points, `waves` spreads them across its paths, and `glow` always runs from the centre outward. Set `gradient` on line or waves to colour them by position instead.

## Shapes

| Type | Required | Optional | Behaviour |
| --- | --- | --- | --- |
| `orb` | `x`, `y`, `radius` | `stroke`, `arc`, `wedge` | A disc centred at x, y. `stroke` (a width) draws only the outline. `arc: [from, to]` keeps part of it: filled, it closes with a straight chord, so `[180, 360]` is a top half-disc. Add `wedge: true` to close through the centre for a pie slice. A stroked arc is an open curve. |
| `ellipse` | `x`, `y`, `rx`, `ry` | `rotate`, `stroke`, `arc`, `wedge` | The same as orb with two radii. A stroked, rotated ellipse split into two arcs makes a planetary ring. |
| `rect` | `x`, `y`, `w`, `h` | `radius`, `rotate`, `stroke` | x and y are the top-left corner. `radius` rounds the corners (in short-side units). Rotation turns it about its centre. |
| `polygon` | `points` | `smooth`, `stroke` | Three or more `[x, y]` pairs. Fills even-odd, so a self-crossing star has a hollow core. `smooth: true` runs a curve through the points, for hills, leaves, dunes, clouds and blobs. |
| `line` | `points` | `size` (0.003), `smooth` | A stroke through two or more points, with round caps and joins. |

## Landscape

| Type | Required | Optional | Behaviour |
| --- | --- | --- | --- |
| `ridge` | `profile` | `roughness` (0.08), `trees` (0), `forest` (`"pine"`) | A silhouette filled to the bottom of the canvas. `profile` holds evenly spaced crest heights from left to right; smaller values are higher. `roughness` (0–0.5) adds fractal detail. `trees` (0–0.5) is the tallest tree height, giving a forest along the crest. `forest: "round"` grows broadleaf trees instead of conifers. |
| `lake` | `y`, `x`, `light` | `reflect` (0), `ripple` (0.5) | Water from `y` down. `x` lines up the glitter path with the light source; `light` is the glitter colour. Use a gradient `color` from the horizon to the foreground. `reflect` (0–1) mirrors everything painted above the waterline, broken by `ripple` (0–1). Paint boats, piers and near shores after the lake. |
| `skyline` | `y`, `height` | `width` (0.06), `windows` (0), `light`, `variety` (0.5) | A row of buildings standing on ground line `y`, filled to the bottom. `height` is the tallest building as a fraction of canvas height, and `width` the average building width. `windows` (0–1) is the share of lit windows, in colour `light`. `variety` (0–1) adds setbacks, antennas and spires. Stack two rows, the farther one lighter. |

## Atmosphere and marks

| Type | Required | Optional | Behaviour |
| --- | --- | --- | --- |
| `glow` | `x`, `y`, `radius` | `falloff` (2) | Soft radial light that fades to nothing at `radius`. Colour stops run from the centre outward. Higher `falloff` gives a tighter core. It screens by default, so it only brightens. Put it behind a sun, a moon or a lamp. |
| `haze` | `y`, `height` | `wisps` (0), `scale` (0.2), `angle` (0), `x` (0.5) | A soft band, densest at `y`, fading over `height`. `wisps` (0–1) breaks it into drifting mist of feature size `scale`. `angle` tilts the band about the point x, y, for the Milky Way or light shafts. Place haze between ridges for depth. |
| `clouds` | `y`, `height` | `cover` (0.5), `scale` (0.25), `stretch` (3), `softness` (0.25) | Noise clouds within a band. `cover` sets how much sky they fill, `scale` the size of a cloud, `stretch` the horizontal elongation, and `softness` the edges (0 is crisp and flat-vector, 1 is vaporous). Colour stops run top to bottom of the band: put the lit colour first. |
| `stars` | `count` | `size` (0.002), `band`, `angle`, `x`, `y` | Points of random brightness, a few with sparkle crosses. With `band` (a width), the stars gather along a line through x, y at `angle`, like the Milky Way. |
| `rain` | `count` | `size` (0.025), `angle` (15.6) | Thin streaks. Try opacity 0.12–0.2. A positive angle slants like `/`. |
| `birds` | `count`, `x`, `y` | `size` (0.025), `spread` (0.24) | A flock around x, y. `spread` is the flock's width as a fraction of the canvas width. |

## Patterns

| Type | Required | Optional | Behaviour |
| --- | --- | --- | --- |
| `waves` | `y`, `count`, `amplitude`, `cycles`, `gap` | `size` (0.002) | Up to 500 nested sine paths starting at y, `gap` apart. amplitude and gap are 0–1, cycles 0–16. |
| `pattern` | `pattern`, `spacing` | `fill` (0.5), `angle` (0), `area` ([0,0,1,1]) | A repeating fill inside `area` ([x0, y0, x1, y1]). The kinds are `stripes`, `dots`, `grid`, `checker`, `rings` (concentric about the area centre) and `halftone`. Halftone dot size follows `gradient`, so `"gradient": "up"` grows the dots toward the top. `spacing` is the repeat distance, `fill` the inked share of each repeat, and `angle` rotates the pattern. Combine with `clip` to stripe a sun or texture a shape. |

Counts are integers from 1 to 50000. Keep them practical for the canvas size: a few hundred stars suit a phone wallpaper and a few thousand a 4K print.

## The report

`render.mjs` prints JSON: `out`, `width`, `height`, `seed`, `bytes`, `ms` and `warnings`. With `--layers` it adds each layer's `painted` and `visible` shares of the canvas. Act on every warning. The checks cover:

- layers that paint nothing, or end up almost entirely hidden by later layers
- silhouettes that barely differ from what lies behind them
- discs whose edges nearly touch each other or a crest in front
- shapes that sit within a hair of the frame edge, or are cropped by a sliver
- ridge crests that run together
- a narrow overall value range, which reads flat as a thumbnail
- busy `reserve` areas

## Reproducing and revising

An image is reproduced by the same scene, seed and renderer version. To revise, keep the seed and change only the layers concerned. Give a layer an explicit `seed` before reordering the layers around it. Changing the canvas size changes fine noise detail (ridge roughness, tree placement), so finalise the size before polishing details.
