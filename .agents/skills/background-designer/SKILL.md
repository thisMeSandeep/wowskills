---
name: background-designer
description: Choose and build the background of a page, section, hero, card, slide or app screen. Decides between plain colour, gradient, soft folds, pattern, illustrated scene, photo and framed stage, then builds it with readable text on top. Use when someone asks for a background, hero backdrop, gradient, mesh, texture, grain, wallpaper behind content or colour palette for one, says a page looks flat, empty, generic or AI-made, or when designing any page whose background has not been decided.
license: MIT
metadata:
  collection: peacedesigns
  version: "1.0.0"
---

# Background Designer

A background sets the mood and then gets out of the way. Choose it on purpose, build it from few colours, keep it quiet where the words are, and check it by looking and measuring.

The scripts need Node.js 18+ and nothing else: no install, network or API key.

## Three rules

1. **The content decides.** Name what people came to read, do or look at before choosing anything. The more they have to do on a screen, the plainer its background.
2. **One idea, one place.** Pick one technique and use it once, usually in the hero. The rest of the page stays plain, which is what makes that one place feel special.
3. **Plan the quiet area first.** Decide where the text goes, then design the background around that space. Never add texture first and rescue the text afterwards.

## Workflow

Replace SKILL_DIR with the folder containing this file. Quote paths that contain spaces.

### 1. Read the situation

Look at the project: its colours, type, framework, dark mode and any brand rules. Keep existing brand colours. Then answer four questions, asking the user only if the answer would change the choice:

- What is this surface for: reading, working, or making a first impression?
- What sits on top: a headline, a product picture, a form, a table?
- What should it feel like, in two words? "Calm, soft" and "precise, technical" lead to different places.
- What real material exists: a photo, a product, a place, a brand shape?

### 2. Choose

Start at the top and stop at the first row that fits.

| Situation | Background | Why |
| --- | --- | --- |
| Dashboard, table, form, settings, editor, long reading | **Plain** | Any texture competes with the work |
| Section between two others | **Plain**, one tone apart | Tone separates sections without decoration |
| A strong photo of the real place, person or product exists | **Photo**, or a **stage** | Nothing invented is as convincing |
| The hero shows a product screen | **Stage**: scenery behind, product in the middle, ground in front | Gives a flat screenshot a place to be |
| Story, travel, wellbeing, children, seasonal or editorial | **Scene**: a few large illustrated shapes | Says something words cannot |
| Developer tool, data, hardware, technical brand | **Dissolve** or a faint **pattern** | Built from the same units as the subject |
| Calm, personal, beauty, health or finance; little to show | **Folds** or a **wash** | Gives depth without a subject |
| Still unsure | **Plain**, with better type and spacing | Usually the real problem |

If two fit, take the plainer one. A flat page often needs hierarchy or content, not a background; say so when that is the case.

Do not reach for the defaults that mark a page as generated: a purple to blue gradient, blurred blobs in opposite corners, a glowing grid on black, glass cards over a colourful mesh, floating shapes, or a stock photo of people at laptops. They are not wrong in themselves. They are what appears when nobody made a choice.

### 3. Pick colours

One hue in several depths is enough for most backgrounds. Read [colour](references/colour.md) for five ready palettes, how far apart tones should be, text colours and dark mode.

```sh
node "SKILL_DIR/scripts/palette.mjs" ramp "#93C5FD"
node "SKILL_DIR/scripts/palette.mjs" check "#EEF6FF" "#DBEAFE" "#BFDBFE"
```

`ramp` builds tones from 50 to 950 around one colour. `check` reports steps that are out of order or look the same. Both give the contrast of white and of the darkest step on every tone.

### 4. Build

Follow the matching section of [recipes](references/recipes.md). For photos and generated pictures, also read [images](references/images.md). Four complete pages show the harder techniques. Open one, take the part you need, then change its colours and shapes to suit the project:

- [folds.html](assets/examples/folds.html): cloth-like light and shadow in one hue.
- [dissolve.html](assets/examples/dissolve.html): solid colour that breaks into tiles and becomes the page.
- [scene.html](assets/examples/scene.html): a sprayed sun, layered hills and one tiny subject.
- [stage.html](assets/examples/stage.html): a rounded frame with sky, product and ground.

Always:

- Put a plain colour or gradient underneath, so the page is complete before an image or script loads.
- Hide decoration from screen readers with `aria-hidden="true"` or `alt=""`, and add `pointer-events:none` to anything in front of content.
- Finish the edge on purpose: a clean cut, a rounded frame, or a fade that ends in exactly the next section's colour.
- Keep it still. If motion adds meaning, make it slow, and stop it under `prefers-reduced-motion`.

### 5. Look and measure

Take screenshots at 1440 and 390 pixels wide, with the content and with it hidden (`visibility:hidden`). Use a browser tool, or an installed Chrome:

```sh
CHROME --headless --hide-scrollbars --window-size=1440,900 --virtual-time-budget=3000 --screenshot=/ABSOLUTE/bare.png "file:///ABSOLUTE/page.html"
```

Headless Chrome may not go below about 500 pixels wide. If the narrow picture is cut off, use a browser tool's phone size.

Measure the empty background where the text sits. `--area` is left, top, right and bottom as parts of the image. Give the faintest text colour used there, and add `--large` only for text of 24px and up.

```sh
node "SKILL_DIR/scripts/check.mjs" bare.png --text "#FFFFFF" --area 0.2,0.2,0.8,0.6
```

It reports the lowest contrast in the area and how busy it is (`detail`: calm text areas stay under 1). Fix every warning by moving or calming the background before touching the text.

Then look at the pictures and answer:

1. Do you read the headline first, and only then notice the background?
2. Is the text still on the quiet part at 390 pixels wide?
3. Is there visible banding, a hard seam, or a shape cut off by accident?
4. Does it say something about this product, or would it suit any other?
5. Cover the background with a plain colour. Is the page worse? If not, keep the plain colour.

### 6. Deliver

Say what you chose and why in a sentence or two, where the colours are set, and anything you could not check. If you did not see it rendered, say so.
