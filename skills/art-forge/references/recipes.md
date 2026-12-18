# Recipes

Layer snippets for common subjects and effects. Coordinates assume a landscape canvas; scale and move them to fit. Each snippet is a list of layers to place in order within `layers`.

## Light sources

**Sun sunk behind a ridge.** Glow first, then the disc, then the ridge, which crosses the disc about a third of the way up. Don't let the crest just graze the disc.
```json
[
  {"type": "glow", "x": 0.62, "y": 0.45, "radius": 0.5, "falloff": 2.2, "color": ["#ffe2a8", "#f08a6a"], "opacity": 0.6},
  {"type": "orb", "x": 0.62, "y": 0.45, "radius": 0.15, "color": ["#fff4c8", "#ffc27a"]},
  {"type": "ridge", "profile": [0.62, 0.55, 0.5, 0.58, 0.52], "color": "#8a4d63"}
]
```

**Crescent moon.** Cut the disc with an offset disc. This works over any sky because nothing is painted in the sky colour.
```json
[{"type": "orb", "x": 0.2, "y": 0.2, "radius": 0.06, "color": "#fff3dc", "cut": {"type": "orb", "x": 0.225, "y": 0.185, "radius": 0.055}}]
```

**Moon halo.** Add `{"type": "glow", "x": 0.2, "y": 0.2, "radius": 0.3, "falloff": 2.6, "color": "#c9c3e6", "opacity": 0.45}` before the moon.

**Striped retro sun.** Use horizontal cuts that thicken toward the bottom. A script can generate the cut list.
```json
[{"type": "orb", "x": 0.5, "y": 0.4, "radius": 0.21, "color": ["#ffe66b", "#ff9a4a", "#ff3d8b"],
  "cut": [{"type": "rect", "x": 0.2, "y": 0.42, "w": 0.6, "h": 0.006}, {"type": "rect", "x": 0.2, "y": 0.46, "w": 0.6, "h": 0.01},
          {"type": "rect", "x": 0.2, "y": 0.5, "w": 0.6, "h": 0.014}, {"type": "rect", "x": 0.2, "y": 0.545, "w": 0.6, "h": 0.018}]}]
```
Alternatively, draw a `pattern` of stripes in the sky colour clipped to the same orb.

**Light rays.** Thin triangles fanning from the light, screened and faded. Generate 5–9 with a script and vary their widths.
```json
[{"type": "polygon", "points": [[0.62, 0.45], [0.3, 1.05], [0.42, 1.05]], "color": "#ffe8b0", "blend": "screen", "opacity": 0.25, "fade": [1, 0]}]
```

**Lamp or window glow.** A small `glow` (radius 0.03–0.06) behind a tiny bright orb. Warm light against a cool night reads instantly.

## Land and water

**Aerial perspective.** Use 3–5 ridges from the lightest to the darkest, each lower on the canvas, with `haze` bands between them. `palette.mjs ramp DARK SKY 5` makes the colours.
```json
[
  {"type": "ridge", "profile": [0.45, 0.4, 0.47, 0.36, 0.5], "roughness": 0.06, "color": "#a9bcb9"},
  {"type": "haze", "y": 0.52, "height": 0.16, "wisps": 0.4, "color": "#e6ebe4", "opacity": 0.85},
  {"type": "ridge", "profile": [0.58, 0.52, 0.6, 0.55], "color": "#5d7e7e", "trees": 0.05},
  {"type": "ridge", "profile": [0.85, 1.1, 1.2, 0.95], "color": "#1b2d33", "trees": 0.25}
]
```

**Snowcaps.** Repeat a ridge with the same `profile`, `roughness` and an explicit `seed`, in white, clipped to a rect above the snowline. The two silhouettes match exactly.
```json
[
  {"type": "ridge", "seed": 77, "profile": [0.6, 0.3, 0.55, 0.4, 0.62], "roughness": 0.1, "color": "#56607a"},
  {"type": "ridge", "seed": 77, "profile": [0.6, 0.3, 0.55, 0.4, 0.62], "roughness": 0.1, "color": ["#ffffff", "#c9d3e6"], "frame": "shape", "clip": {"type": "rect", "x": 0, "y": 0, "w": 1, "h": 0.42}}
]
```

**Mirror lake.** Paint everything above the water first, then the lake with `reflect`. Paint shores, boats and piers after it.
```json
[{"type": "lake", "y": 0.64, "x": 0.35, "light": "#ffe2a5", "reflect": 0.4, "ripple": 0.5, "color": ["#92b7aa", "#367180", "#1d4556"]}]
```

**Rolling hills and dunes.** Use smooth polygons that extend past the frame. Angle the gradient across a dune for its lit and shadow sides.
```json
[
  {"type": "polygon", "smooth": true, "points": [[-0.1, 0.7], [0.2, 0.58], [0.5, 0.66], [0.8, 0.55], [1.1, 0.64], [1.1, 1.1], [-0.1, 1.1]], "color": ["#8fbf6a", "#4f8a4a"]},
  {"type": "polygon", "smooth": true, "points": [[-0.1, 0.85], [0.35, 0.72], [0.7, 0.82], [1.1, 0.76], [1.1, 1.1], [-0.1, 1.1]], "color": ["#e7b07a", "#b8693f"], "gradient": 60}
]
```

**Road into the distance.** Use a polygon that narrows to the horizon, with a dashed centre line generated as short `line` segments whose spacing shrinks toward the horizon.
```json
[{"type": "polygon", "points": [[0.47, 0.6], [0.53, 0.6], [0.85, 1.02], [0.15, 1.02]], "color": ["#5a5a66", "#2c2c34"]}]
```

**Ground fog.** A full-width rect that fades in toward the bottom, or a `haze` with `wisps`.
```json
[{"type": "rect", "x": 0, "y": 0.6, "w": 1, "h": 0.4, "color": "#dfe6e8", "fade": [0, 0.8]}]
```

## Objects

**Sailboat.** A hull trapezoid and two sail triangles. Keep it small: in a landscape it is the accent, not the subject.
```json
[
  {"type": "polygon", "points": [[0.52, 0.776], [0.562, 0.776], [0.553, 0.787], [0.527, 0.787]], "color": "#132f3f"},
  {"type": "polygon", "points": [[0.541, 0.692], [0.541, 0.77], [0.522, 0.77]], "color": "#fff4d1"},
  {"type": "polygon", "points": [[0.543, 0.706], [0.543, 0.77], [0.56, 0.77]], "color": "#f37e44"}
]
```

**Cabin with a lit window.**
```json
[
  {"type": "rect", "x": 0.3, "y": 0.66, "w": 0.06, "h": 0.06, "color": "#2a1f22"},
  {"type": "polygon", "points": [[0.292, 0.665], [0.33, 0.62], [0.368, 0.665]], "color": "#1c1416"},
  {"type": "glow", "x": 0.318, "y": 0.69, "radius": 0.04, "color": "#ffcf7a", "opacity": 0.6},
  {"type": "rect", "x": 0.312, "y": 0.682, "w": 0.012, "h": 0.016, "color": "#ffd98a"}
]
```

**Lighthouse with beam.**
```json
[
  {"type": "polygon", "points": [[0.71, 0.4], [0.94, 0.33], [0.94, 0.47]], "color": "#fff2c2", "blend": "screen", "opacity": 0.35, "gradient": "right", "fade": [1, 0]},
  {"type": "polygon", "points": [[0.69, 0.62], [0.73, 0.62], [0.722, 0.42], [0.698, 0.42]], "color": ["#f2eee6", "#c9c2b8"], "gradient": "right"},
  {"type": "rect", "x": 0.695, "y": 0.385, "w": 0.03, "h": 0.035, "color": "#ffe9a8"},
  {"type": "polygon", "points": [[0.69, 0.388], [0.71, 0.36], [0.73, 0.388]], "color": "#2b2f3a"}
]
```

**A lone tree.** A trunk polygon plus 3–5 overlapping canopy orbs, all in one colour so they merge into one silhouette.
```json
[
  {"type": "polygon", "points": [[0.495, 0.8], [0.505, 0.8], [0.503, 0.62], [0.52, 0.56], [0.5, 0.6], [0.48, 0.55], [0.497, 0.62]], "color": "#1d2420"},
  {"type": "orb", "x": 0.5, "y": 0.52, "radius": 0.07, "color": "#1d2420"},
  {"type": "orb", "x": 0.46, "y": 0.55, "radius": 0.05, "color": "#1d2420"},
  {"type": "orb", "x": 0.545, "y": 0.545, "radius": 0.055, "color": "#1d2420"}
]
```

**Standing figure (silhouette, small in frame).** A head orb, a tapered body polygon and two leg lines. Keep the figure under 8% of the height so it reads as scale, not as a portrait.
```json
[
  {"type": "orb", "x": 0.3, "y": 0.712, "radius": 0.007, "color": "#14121a"},
  {"type": "polygon", "smooth": true, "points": [[0.294, 0.722], [0.306, 0.722], [0.309, 0.75], [0.291, 0.75]], "color": "#14121a"},
  {"type": "line", "points": [[0.296, 0.748], [0.295, 0.772]], "size": 0.004, "color": "#14121a"},
  {"type": "line", "points": [[0.304, 0.748], [0.305, 0.772]], "size": 0.004, "color": "#14121a"}
]
```

**Ringed planet.** Split an ellipse ring into a back arc (before the planet) and a front arc (after it). Clip soft-light stripes to the disc for cloud bands.
```json
[
  {"type": "ellipse", "x": 0.5, "y": 0.55, "rx": 0.45, "ry": 0.1, "rotate": -14, "arc": [180, 360], "stroke": 0.016, "color": "#e9c9a0"},
  {"type": "orb", "x": 0.5, "y": 0.55, "radius": 0.25, "color": ["#ffd9a0", "#e0745a", "#2a1438"], "gradient": 150},
  {"type": "pattern", "pattern": "stripes", "spacing": 0.06, "fill": 0.35, "angle": -14, "color": "#ffffff", "opacity": 0.12, "blend": "soft-light", "clip": {"type": "orb", "x": 0.5, "y": 0.55, "radius": 0.25}},
  {"type": "ellipse", "x": 0.5, "y": 0.55, "rx": 0.45, "ry": 0.1, "rotate": -14, "arc": [0, 180], "stroke": 0.016, "color": "#e9c9a0"}
]
```

**Night city over water.** Use two `skyline` rows, the far one lighter with dim windows and the near one dark with warm windows. Put haze between them, then a `lake` with `reflect` around 0.5. See `assets/harbor.json`.

## Sky

- **Milky Way:** a tilted `haze` (`angle`, `wisps` 0.8, `blend` screen, opacity 0.3) under a `stars` layer with the same `band` and `angle`.
- **Stars fading toward the horizon:** `"fade": [1, 0], "frame": "canvas"` on the stars.
- **Flat-vector clouds:** `clouds` with `softness` 0, `cover` 0.35 and `stretch` 4, in two tones (lit top stop first).
- **Nebula:** large `clouds` with `softness` 0.9, a two-hue gradient at an angle, `blend` screen and opacity 0.4.

## Generating repeated geometry

For grids, rays, dashes, fences, windows on a single building, rows of hills or any regular structure, write a small local script that emits layers. Then render the JSON it writes. Keep the generated JSON with the deliverable so the image reproduces without the script.

```js
// grid.mjs: perspective floor lines appended to a scene
import { readFileSync, writeFileSync } from 'node:fs';
const scene = JSON.parse(readFileSync('scene.json', 'utf8')), H = 0.62;
for (let k = 1; k <= 12; k++) {
  const y = +(H + (1 - H) * (k / 12) ** 2.1).toFixed(4);
  scene.layers.push({ type: 'line', points: [[-0.02, y], [1.02, y]], size: 0.0015 + 0.004 * k / 12, color: '#ff4fd8' });
}
for (let i = -9; i <= 9; i++)
  scene.layers.push({ type: 'line', points: [[0.5 + i * 0.004, H], [+(0.5 + i * 0.11).toFixed(4), 1.02]], size: 0.004, color: '#ff4fd8', gradient: 'down', fade: [0.2, 1] });
writeFileSync('scene.json', JSON.stringify(scene, null, 1));
```
