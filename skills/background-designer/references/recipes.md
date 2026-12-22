# Recipes

Each recipe says when to use it, how to build it and what usually goes wrong. Colours are examples; set them as variables in one place.

## Plain

For work, reading and most sections. Plain is a decision, not a missing one: the interest comes from tone, type and spacing.

```css
.page { background: #fff; }
.section--soft { background: #F7F7F8; }           /* 2 to 4 points of lightness from its neighbour */
.panel { background: #fff; border: 1px solid rgb(18 18 24 / .08); border-radius: 16px; }
```

Alternate two tones at most, and do not alternate every section. A strong solid colour also counts as plain, and is often bolder than a gradient.

**Goes wrong:** many slightly different greys; a hairline and a shadow and a tone step doing the same job.

## Wash

One hue drifting from light to slightly deeper. For a quiet hero, an empty state, a sign-in page or a slide.

```css
.wash {
  background: linear-gradient(160deg, #EEF6FF, #BFDBFE);
  background: linear-gradient(160deg in oklab, #EEF6FF, #DBEAFE 45%, #BFDBFE);
}
/* Light from one direction: one soft source, not one in every corner. */
.lit { background: radial-gradient(70% 60% at 80% 0%, #DBEAFE, transparent) #fff; }
/* Dark: a single low glow behind the subject. */
.night { background: radial-gradient(50% 45% at 50% 100%, #1B2A4A, transparent) #0B0D12; }
```

- Let light come from one place, and put the deeper tone away from the text.
- To end in a white page, fade through the palest tone instead of straight to white: `#BFDBFE, #EEF6FF 70%, #fff`.
- Large, slow gradients can show bands. Hide them with faint grain:

```html
<svg class="grain" aria-hidden="true"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>
```

```css
.grain { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .04; pointer-events: none; }
```

**Goes wrong:** three or more hues; a glow in each corner; strong grain on a calm brand.

## Folds

Light and shadow like draped cloth, in one hue. For calm, personal or premium subjects with nothing to show. See [folds.html](../assets/examples/folds.html).

What makes it look like cloth and not like blurred blobs:

- **Every fold has a crease.** The tone is lightest just above a curve and darkest just below it, then both fade away. A blob is soft on all sides.
- **The crease is not even.** It is crisp in the middle and dissolves towards its ends.
- **Two or three folds,** flowing in roughly one direction, each softer than the last.
- **They stay on one side.** The words get the smooth part.

In the example, `FOLDS` holds the curves. Change `at` for the path, `light` and `shade` for strength, `sharp` for the crease, and `from` and `to` for where it fades. It draws once on a small canvas, so it is cheap and sharp enough at any size.

**Goes wrong:** folds of equal strength across the whole area; a crease running through the headline; more than about 12 points of lightness.

## Pattern

Dots, lines or a grid at the edge of notice. For technical products, or to show that a surface is a canvas.

```css
.dots { background: radial-gradient(circle, rgb(18 18 24 / .10) 1px, transparent 1.5px) 0 0 / 22px 22px #fff; }
.grid { background: linear-gradient(rgb(18 18 24 / .05) 1px, transparent 1px) 0 0 / 40px 40px, linear-gradient(90deg, rgb(18 18 24 / .05) 1px, transparent 1px) 0 0 / 40px 40px, #fff; }
```

Fade it away from the text by putting the pattern on its own layer with `mask-image: radial-gradient(closest-side, transparent 40%, #000)`. Tie its size to the layout grid.

**Goes wrong:** lines strong enough to read as a table; a pattern under body text; a pattern with a gradient with a glow.

## Dissolve

A solid colour breaks into tiles, then into pieces, and becomes the page below. It is a transition and a texture at once, so the hero needs no other edge. For technical and data subjects. See [dissolve.html](../assets/examples/dissolve.html).

- **The text area is completely solid.** Breaking begins well below the last line of text.
- **It has three stages:** gaps open between tiles, tiles shrink, then they scatter. Going from solid to random looks like noise.
- **The edge is a wave,** higher on one side. A level edge looks like a loading error.
- **It ends in the next section's exact colour.** Set `--page` to it.
- One small object riding the edge, related to the product, turns a texture into an idea.

Change `edge` for the wave, `DEPTH` for the spread and `CELL` for the tile size. On phones the wave gets steeper, so check that it stays below the button.

**Goes wrong:** texture behind small links under the button; tiles smaller than 5px, which shimmer while scrolling.

## Scene

A few large illustrated shapes. For stories, places, seasons and feelings. See [scene.html](../assets/examples/scene.html).

- **One big, one wide, one tiny.** A sun, some hills and a single small figure or tree. The tiny one gives scale and is what people remember.
- **Leave half empty.** The big shape sits on one side and the words on the other.
- **Paler with distance,** and each layer fades towards its base so the next one stands out.
- **Texture lives in the fades.** Shapes keep clean top edges and dissolve into sprayed dots below. Even grain over everything looks like a filter.
- **Five colours or fewer,** with one warm and one cool family.

SVG suits up to about ten shapes. Its `feTurbulence` filter is slow to draw on large screens, so if the page scrolls badly, save the scene as a WebP or AVIF image and use that. Never animate a layer that has the filter. For richer artwork, use an art or image tool if there is one, following [images](images.md).

**Goes wrong:** many medium-sized objects; clip-art detail; a subject behind the text on narrow screens.

## Stage

A picture of a place with the product standing in it. For a hero that shows a screen. See [stage.html](../assets/examples/stage.html).

Three layers do the work:

1. **Behind:** sky, wall or landscape, low in detail. The headline sits here.
2. **Middle:** the product, large, running off the bottom.
3. **Front:** grass, a table edge or a hill that covers the product's end. It needs a transparent background and `pointer-events: none`.

- Round the whole stage (24 to 40px) with a thin margin around it. The page outside stays white, so the picture reads as an object and nothing below has to match it.
- Let the product continue under the front layer. If it stops short, it floats.
- Keep navigation and small controls on solid white or black surfaces, not on the picture.
- Light must agree: with bright sky behind, the product casts a soft, wide, slightly blue shadow, not a black one.

**Goes wrong:** the front layer hides something people need; the scenery has nothing to do with the product; a busy sky behind the headline.

## Cost

- CSS gradients cost nothing. A canvas drawn once is cheap; redraw it only when its size changes.
- A hero image should be under about 200 KB. See [images](images.md) for formats.
- Avoid `background-attachment: fixed`, large `backdrop-filter` areas and blurred elements bigger than the screen. They make scrolling stutter on phones.
- In React, Vue and similar, put the drawing code in a mount effect, draw into the component's own canvas and disconnect the `ResizeObserver` on unmount.
- For places without a browser, such as slides, email or a native app, take a screenshot of the background at twice its display size and use it as an image.
