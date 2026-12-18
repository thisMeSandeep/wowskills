---
name: art-forge
description: Create original procedural artwork offline from a brief, including illustrated landscapes, grainy album covers, space posters, abstract patterns, pixel art and wallpapers. Use for deterministic PNG generation and revisions from editable JSON scenes with Node.js. Best for stylized graphics, not photographic retouching.
---

# Art Forge

Translate the brief into an original layered composition. Use the bundled Node.js 18+ renderer. It runs offline using built-in modules, with no browser, fonts, API keys or downloads.

1. Infer missing art direction from the intended use. Decide on the aspect ratio, main silhouette, negative space, palette and texture. Keep subjects away from important crop edges. For covers with future typography, reserve a quiet area. The supplied renderer draws shapes and textures without a lettering engine.
2. Read [scene syntax](references/scene.md). Choose a sample below if it helps. Author a new JSON file in the user's output folder. For a revision, preserve the original seed and unchanged layers. Write outputs outside the installed skill.
3. Resolve SKILL_DIR to the directory containing this file. Render from the user's workspace, replacing the example paths with real paths. Quote paths containing spaces.

```sh
node "SKILL_DIR/scripts/render.mjs" "scene.json" "art.png"
```

4. Check the reported dimensions. Inspect the image at thumbnail and full size if you can. Check contrast between adjacent silhouettes, the placement of light and reflection, cropped subjects and accidental tangencies. Change the relevant layer and render again as needed. Use a new output name or `--force` for your own disposable drafts.
5. Return the PNG and editable scene, stating any material assumptions or unverified visual checks. For a series, keep a consistent palette and framing. Vary compositions deliberately. Reproducing an image requires the same scene, seed, dimensions and renderer.

## Examples

- [Ember](assets/ember.json) — square print with layered ridges, birds and a pine forest.
- [Stillwater](assets/stillwater.json) — wide mountain lake with reflected sunlight and a sailboat built from polygons.
- [Transit](assets/transit.json) — portrait space poster with overlapping discs and flowing curves.
- [Rain](assets/rain.json) — low-resolution scene enlarged with integer scaling.

For subjects beyond the examples, construct silhouettes from polygons and lines. Generate repeated shapes or curves with a small local script that emits plain scene JSON. Keep the resulting JSON so another agent can reproduce the work directly.
