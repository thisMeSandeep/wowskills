# Product visuals

Turn a feature description into a picture that shows what the product does. Ask for a single illustration, a sequence for a landing page or a small interactive example. The skill uses the product's own content and visual style.

> Replace the icons on our review page with illustrations. Show three poster drafts, a reviewer suggesting a warmer sky and the final print. Let visitors try the change.

## Try it offline

Open the [poster demo](assets/demo.html) and switch between **Basic icons** and **Illustrations**. Open the folder, warm the sky and replay the approval stamp. Select **Dark mode** below the examples to see the same artwork on a darker page.

- [Labelled trail map](assets/examples/showcase.html) fills the page with the same map and names each layer.
- [Trail map](assets/examples/layers.html) shows how a route, trails and terrain fit together. Choose **Join layers** to assemble the map.
- [Saved places](assets/examples/empty.html) shows how little detail a small empty state needs. It works without JavaScript.

The examples use original inline SVG and local files. Keep the assets folder together when copying them. The [stylesheet](assets/product-visuals.css) can also be used independently.

## Install

From the collection root, install just this skill.

```bash
npx skills add . --skill product-visuals
```

Once published, install from the [collection](../../README.md).

```bash
npx skills add thisMeSandeep/peacedesigns --skill product-visuals
```

## What to ask for

> Show how our receipt scanner turns a photo into an expense. Keep the same merchant and amount visible in both places. Use our existing colours.

> Draw a small illustration for an empty reading list. Keep it static and leave the copy and button alone.

The [skill](SKILL.md) covers choosing the scene, composing it and checking it at real sizes. The [recipes](references/components.md) explain how to construct and adapt the artwork. It works on its own or alongside the collection's style and micro-interaction skills.
