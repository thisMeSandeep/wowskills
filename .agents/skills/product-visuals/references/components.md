# Building an illustration around a feature

## A stack that opens

Use a stack to show alternatives, history or grouping. Make the distinguishing part of each item visible even while the stack is closed. In the [folder](../assets/demo.html), the three skies sit above the lip. A set of contracts might expose dates at the top edge instead.

1. Define the shared content once. Vary only what the product changes. Draw at least one recognisable contour across every variation.
2. Place the pivot near the held edge. A small fan of roughly 12° to either side exposes corners. Draw the front lip last so it masks the bottoms. The demo groups these pieces under `#folder`.
3. For comparison, translate the centres apart and straighten the main item. Move the lip out of the way. Check the extreme corners on both sides during travel. If the distinguishing detail is still hidden, reduce the number of samples or use a side-by-side crop.

## A miniature interface

Choose an interaction whose target and consequence fit in the same frame. Keep one fragment of the real product. In the poster review, the point of the cursor stays near the sun and the note sits over the lower margin. The mountains stay fixed while only the sky and reply change.

For a spreadsheet, a highlighted cell could feed a nearby total. Recalculate it from the visible inputs. For a transcript editor, align a selected phrase to the corresponding waveform interval. Avoid random colour bars standing in for meaningful data. If the annotation needs a full sentence, lay it out as HTML and point to the feature using a short leader or a shared highlight.

## A finished object

Place proof of the outcome on the affected item. A print stamp can straddle the sheet and the background. In a delivery tracker, the route should terminate at the destination. In both cases the final object and status need to be readable simultaneously. Try covering the status. If removing it also removes the entire idea, bring more of the underlying object into view.

For a seal, use a circular edge with a small radial variation. The demo adds 1.65 units to a radius of 48 using a cosine with 22 cycles. The lettering follows a separate, smooth path so the edge never distorts the text. Keep essential approval information outside this decorative lettering.

## An exploded view

Use separation to explain contributions to the whole. The [map](../assets/examples/layers.html) has a ground, paths and a selected route.

- Choose a common local origin and draw all related parts in that space. Reuse the actual path for both the base line and the highlighted segment. Apply the same projection to every plane, then translate the planes vertically in screen space.
- For a simple oblique view, SVG `matrix(1 .38 -1 .38 0 0)` maps a square to a diamond. A point at (x, y) lands at (x − y, .38 × (x + y)) relative to the origin. Place readable labels or upright markers after projection. Avoid shearing the text.
- Use transparent upper planes so the joined state preserves the whole object. Let outlines or guides fade when they coincide. Toggle between assembled and separated states and inspect both. Rail lines, holes or connectors should meet without a jump.

If the feature is a decision, use a diagram instead. Draw the actual branch condition beside the fork and emphasise one complete path. Keep endpoints visible even when removing secondary branches on narrow screens.

## An empty state

Draw the receptacle or affordance for the missing item. The [saved places example](../assets/examples/empty.html) uses a folded map and the outline of a pin. A print queue could show an empty paper tray. Leave the slot empty. Let the surrounding UI explain how to fill it. A tiny illustration generally benefits from one line weight, few shapes and no internal text.

## Web integration

The stylesheet scopes its tokens to `.pv`. Put `data-theme="dark"` on that element or a parent, or override the custom properties with the product's existing tokens. Add `.pv-frame` only if a ground helps. Use `.pv-art` on a responsive SVG and `.pv-action` on a real button. The example below assumes the heading already explains the artwork.

```html
<div class="pv">
  <div class="pv-frame" aria-hidden="true">
    <svg class="pv-art" viewBox="0 0 360 220">
      <rect x="94" y="42" width="172" height="136" rx="12" fill="var(--pv-paper)" />
      <path d="M120 128 L150 98 L180 118 L240 68"
            fill="none" stroke="var(--pv-accent)" stroke-width="6" />
    </svg>
  </div>
</div>
```

For informative artwork, use a labelled figure or SVG with `role="img"` and an accessible name describing the result. If the graphic is a file loaded through an image element, put the equivalent description in its alt attribute. Use real text outside the graphic for important values. An external SVG file has its own document and cannot inherit the host's CSS variables.
