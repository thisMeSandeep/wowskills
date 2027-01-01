# Background designer

Choose a background on purpose, build it from few colours and keep it quiet where the words are. The skill decides between plain colour, a wash, soft folds, a pattern, an illustrated scene, a photo and a framed stage. Then it builds the one that fits, looks at the result and measures the text on top.

It often recommends a plain background. A page that feels flat may need better type or spacing first.

> Our sleep app's landing page feels flat. Give the hero a calm background, and keep the headline easy to read on a phone.

## Try it offline

Open the [reference sheet](assets/demo.html) to compare the kinds of background and the five ready palettes, in light and dark mode. The [showcase](assets/examples/showcase.html) puts one headline on six backgrounds.

- [Folds](assets/examples/folds.html): light and shadow like draped cloth, in one hue.
- [Dissolve](assets/examples/dissolve.html): solid colour that breaks into tiles and becomes the page.
- [Scene](assets/examples/scene.html): a sprayed sun, layered hills and one small tree.
- [Stage](assets/examples/stage.html): a rounded frame with sky, a product and the ground in front.

Everything is original CSS, SVG and canvas in plain HTML files.

## Install

From the collection root, install just this skill.

```bash
npx skills add . --skill background-designer
```

Once published, install from the [collection](../../README.md).

```bash
npx skills add thisMeSandeep/peacedesigns --skill background-designer
```

## Check a background yourself

The scripts need Node.js 18 or newer and nothing else. Run them from this folder.

```bash
# Build a full set of tones around one colour
node scripts/palette.mjs ramp "#93C5FD"

# Measure text contrast on a screenshot, inside the area where the text sits
node scripts/check.mjs hero.png --text "#FFFFFF" --area 0.2,0.2,0.8,0.6
```

## What to ask for

> Suggest three backgrounds for this hero, using our brand colours. Say which one you would ship.

> Put our dashboard screenshot in a landscape so it stops floating on white.

The [skill](SKILL.md) covers choosing and checking. The [recipes](references/recipes.md), [colour guide](references/colour.md) and [image guide](references/images.md) hold the details. It works on its own or alongside the collection's style skills.
