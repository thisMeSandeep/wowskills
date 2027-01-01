---
name: product-visuals
description: Design and build original code-based product illustrations for landing page heroes, feature cards, onboarding and empty states. Use for requests to show how a feature works visually, replace generic feature icons, create a miniature UI scene, layer product mockups, or draw an exploded view or explanatory diagram in SVG, HTML and CSS. Supports static illustrations and interactive previews. Skip ordinary UI styling, icon sets and motion-only changes to existing controls.
license: MIT
metadata:
  collection: peacedesigns
  version: "1.0.0"
---

# Product visuals

Give the viewer something specific to recognise. In a review tool, a comment asking for a warmer sky makes sense when the pointer touches the blue sky of a real draft. The same mountains under a peach sky make the result obvious. A chat bubble alone could belong to hundreds of products.

## Find the picture in the feature

1. Inspect the actual feature, adjacent copy, available space and brand. Identify the **object** a person cares about, the **operation** and the **visible evidence** it worked. Keep this planning internal unless the user wants concepts. Preserve the product's actual capabilities. In an illustrative demo use original sample content.
2. Choose the moment that best answers the viewer's question. For "What will I get?" show the finished object. For "How did it change?" hold the object still and vary one property. For "How do the pieces fit?" separate the parts along one axis and retain their alignment. For an empty state, illustrate what can go here without implying data already exists.
3. Decide what to omit. Keep the detail that distinguishes this feature from its neighbour. Cut unrelated navigation, fake data, incidental toolbars and extra floating badges. If the brief asks for an exact product view, use the supplied UI and preserve its hierarchy.
4. Work within the requested surface. An illustration can occupy a single slot in an existing component. Keep the surrounding layout, copy, controls and theme intact unless the request includes them. Reuse the host's rendering tools and type. For the web, inline SVG suits original shapes and precise alignment. Use HTML for text that needs to wrap and real controls.

## Compose the still first

- Block in the silhouette at the final display size. For a card, try a 360 × 310 viewBox with the subject occupying roughly two thirds of its width. Reserve the outer 20 units for rotation, shadows and state changes. A small empty state can use just a recognisable outline and one identifying detail.
- Put the supporting detail where the action occurs. Anchor a comment to its target, a seal across the edge of its document or a route to actual stops. Cover a low-information edge. Leave faces, totals, names and the one changed property visible.
- Make overlap explain ownership or sequence. Draw the back of a folder, its contents and then its lip. Give touching objects a tight contact shadow. Separate lifted pieces with a softer shadow in the same direction. Flat artwork can express depth with occlusion alone.
- Borrow colour, corners, type and lighting from the host. Reserve the strongest local contrast for the evidence. A diagram might need crisp lines on a plain surface. A paper illustration can use a softly tinted ground. Use texture sparingly at final size.
- For a set, repeat a recognisable object, scale and viewpoint where continuity helps. Vary each silhouette according to the verb. A folder reveals alternatives, a cursor identifies a detail and a stamp selects a result. If the illustrations could trade captions, redesign the weaker one.

See [composition recipes](references/components.md) for construction, failure cases and ways to adapt the examples. [The poster demo](assets/demo.html) compares icons with a three-scene sequence. [The map example](assets/examples/layers.html) uses one shared coordinate system. [The empty state](assets/examples/empty.html) works with no script.

## Make the picture useful in context

Use [product-visuals.css](assets/product-visuals.css) for an optional responsive frame, surface tokens and focus treatment, or map those roles into the host. Keep coordinates, masks and gradients local to each illustration. When rendering several instances, prefix SVG IDs and every reference to them with a stable instance ID. Share definitions once per document where appropriate.

- **Static** is a complete outcome. Keep the essential distinction visible without hover, animation or explanatory tooltips. Use a brief accessible description if the art adds meaning. Hide decorative duplicates from assistive technology.
- **Interactive** suits a comparison, reveal or replay that teaches something extra. Keep the scene readable at rest. Attach one real, named control outside simulated UI and expose changes in text. A chosen state persists until changed. A replay returns to its resting composition. Handle rapid repeats and reduced motion. Keep sample actions local and separate from live product actions.
- **Narrow layouts** need an actual size check. For example, 14 units of SVG text at 240px wide in a 360-unit design become 9.3px. Pull meaningful text into HTML or crop closer and remove secondary detail. Preserve the reference point across crops. A hero can become a single close-up on mobile.

## Check the result

- Cover the heading. Can a viewer point to what happened, or what belongs in an empty view? Check the end state as well as the first frame.
- Inspect at the smallest intended width, at 390px and on desktop in the supported themes. Check clipping, label overlap, contrast and duplicate SVG IDs. Keep meaningful text at 4.5:1 contrast and controls at least 44px tall and wide.
- Try every preview with a keyboard and touch, repeat it quickly and check reduced motion. Verify that rendered artwork and sample copy tell the same story.
