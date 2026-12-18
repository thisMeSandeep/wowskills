# Scene format

A complete minimal scene follows. Layers paint back to front. A later shape occludes earlier ones.

```json
{
  "width": 900, "height": 600, "seed": 200, "grain": 0.2,
  "background": ["#463457","#ffb083","#ffeab7"],
  "layers": [
    {"type":"orb","x":0.6,"y":0.42,"radius":0.18,"color":"#fff2c5"},
    {"type":"ridge","profile":[0.5,0.37,0.62,0.49],"color":"#af5360"},
    {"type":"ridge","profile":[0.59,0.84,0.6],"color":"#302442","trees":0.14}
  ]
}
```

## Canvas

- Required `width` and `height` are integers from 16 to 4096. Optional `scale` (1–32) enlarges the logical pixels after painting. Neither output side may exceed 4096 px. For 1920×1080 pixel art try 320×180 with scale 6.
- Required `seed` is an integer from 0 to 4294967295. Each layer receives its own random stream from the scene seed and its layer index. Set a layer's own `seed` to preserve that stream when reordering layers. Grain uses the scene seed.
- Required `background` and each layer's `color` accept a six-digit hex string or an array of evenly spaced gradient stops. Background stops run top to bottom. Optional `grain` from 0 to 1 adds monochrome print texture at the end. Try 0.15–0.3 for posters or 0 for flat graphics.
- Required `layers` is an array. Every entry needs `type` and `color`. Optional `opacity` from 0 to 1 controls each painted mark. Overlapping marks can accumulate. Output is opaque RGB.
- Coordinates use fractions of the canvas from the upper left. X runs right and Y runs down. Coordinates from −1 to 2 allow cropping. Radii, tree heights, stroke sizes and wave amplitudes use the **shorter canvas side**. Colors always use quoted `#RRGGBB` strings.

## Layers

| Type | Required fields | Options and behavior |
| --- | --- | --- |
| orb | x, y, radius | Circular disc with vertical gradient. Radius 0.001–2. Overlap two to form a crescent. |
| ridge | profile | Two or more evenly spaced height coordinates from left to right. Smaller values put peaks higher. Roughness `roughness` 0–0.5 defaults to 0.08. Set `trees` 0–0.5 for pines along the ridge. Gradient runs downward from the crest over one canvas height. |
| lake | y, x, light | Water begins at y, from 0 to 1. Align x with the sun. Use a single hex for light and a horizon-to-foreground gradient for color. Paint boats and near shores afterward. |
| stars | count | Scatter across the canvas. Default size 0.002. |
| rain | count | Diagonal streaks. Try opacity 0.12 and size 0.025. |
| birds | count, x, y | Flock near the center x,y. Size defaults to 0.025. |
| polygon | points | Three or more [x,y] pairs. Filled by even-odd scanlines, using the full canvas for a vertical gradient. |
| line | points | Two or more [x,y] pairs. Segments interpolate colors by point index. Default size 0.003. |
| waves | y, count, amplitude, cycles, gap | Nested sinusoidal paths. Amplitude and gap are 0–1, cycles 0–16, count 1–500. Default size 0.002. Color interpolates across paths. |

Use single colors for rain, birds and stars. Counts are integers from 1 to 50000 except waves. Size is 0.0001–0.1. Keep counts practical relative to canvas area and mark size.

## Art direction

Use the most atmospheric color on distant hills and the darkest ink in the foreground. A near ridge can frame one side while leaving a valley around the focal point. For a hazy lake, sample the sky near the horizon as the first water stop. For an abstract print, combine offset circles and cropped polygons with a small contrasting accent and a repeated line rhythm. For pixel art, simplify the silhouette before adding texture. Changing the canvas size can change fine details, so inspect the final resolution.
