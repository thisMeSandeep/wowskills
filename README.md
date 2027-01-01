# WowSkills

A collection of portable agent skills. Each folder under `skills/` is independently installable with the Vercel Skills CLI.

| Skill | What it makes | Runtime |
| --- | --- | --- |
| [Music Forge](skills/music-forge/SKILL.md) | Original instrumental music, editable JSON scores and stereo WAVs | Node.js 18+ with no third-party modules |
| [Art Forge](skills/art-forge/SKILL.md) | Procedural illustrations, posters, wallpapers and pixel art as editable JSON scenes and PNGs | Node.js 18+ with no third-party modules |
| [Teach Me](skills/teach-me/SKILL.md) | A lesson in plain English on any topic, with diagrams where they help, as one HTML page you can save as PDF | Node.js 18+ with no third-party modules |
| [Codebase Visualiser](skills/codebase-visualiser/SKILL.md) | An interactive map of a codebase in one HTML file, with source evidence for its relationships | Node.js 18+ with no third-party modules |
| [Concept Visualiser](skills/concept-visualiser/SKILL.md) | Diagrams, sequence charts and step-by-step frames that explain a concept, as SVG, PNG or a page with an endless canvas | Node.js 18+ with no third-party modules. PNG needs an installed Chrome, Chromium or Edge |
| [Background Designer](skills/background-designer/SKILL.md) | A background that suits the page, from plain colour to illustrated scenes, with text that stays readable | Node.js 18+ with no third-party modules |

## Install

List the available skills, install one skill, or select the entire collection.

```sh
npx skills add thisMeSandeep/wowskills --list
npx skills add thisMeSandeep/wowskills --skill music-forge
npx skills add thisMeSandeep/wowskills --skill art-forge
npx skills add thisMeSandeep/wowskills --skill teach-me
npx skills add thisMeSandeep/wowskills --skill codebase-visualiser
npx skills add thisMeSandeep/wowskills --skill concept-visualiser
npx skills add thisMeSandeep/wowskills --skill background-designer
npx skills add thisMeSandeep/wowskills --skill '*'
```

Choose your agent when prompted. Downloading from GitHub requires connectivity. For a fully offline setup with a local checkout and an installed CLI, run `skills add /absolute/path/to/wowskills --skill music-forge`. You can also copy a complete skill folder into your agent's skills directory.

## Make music

Ask your agent to use Music Forge. For example, “Compose a 30-second waltz for a puzzle game. Use soft keys, a descending bass and a bell answer. Make it loop and give me the WAV and editable score.”

To try a score directly from the repo root, run the following command.

```sh
node skills/music-forge/scripts/render.mjs skills/music-forge/assets/lofi.json window-seat.wav
```

Rendering uses local synthesis and works offline. No API keys, subscriptions or sample packs are required. For a new style, see the [score format](skills/music-forge/references/score.md). Run `node --test tests/*.test.mjs` to check the renderer.

## Make art

Ask your agent to use Art Forge. For example, “Create a wide illustrated mountain lake with a coral sun, a tiny sailboat and misty teal pines. Give me the PNG and editable scene.”

Render an example from the repository root with Node.js alone.

```sh
node skills/art-forge/scripts/render.mjs skills/art-forge/assets/harbor.json harbor.png
```

The renderer offers 16 layer types: shapes, ridges with forests, reflecting lakes, city skylines, glow, haze, clouds, stars and patterns. It also supports gradients, blend modes, clipping, transparency, palette reduction and composition warnings. `inspect.mjs`, `variants.mjs` and `palette.mjs` help review renders, compare seeds and work with colour. See the [scene format](skills/art-forge/references/scene.md) and the other guides in `skills/art-forge/references/`. Render images and audio separately to pair an original cover with a track.

## Learn a topic

Ask your agent to use Teach Me. For example, “Teach me how binary search works” or “Explain inflation quickly, in simple words.”

The agent explains the topic in connected, everyday English, without idioms or filler. It works out from your request whether you want the basic idea, a proper understanding or full detail, and asks if it cannot tell. The deeper levels include practical steps for technical topics. You get one HTML file that works offline and has a Save as PDF button.

To see a sample lesson, build a bundled example from the repository root and open the page in a browser.

```sh
node skills/teach-me/scripts/build.mjs skills/teach-me/assets/examples/server-sent-events.html server-sent-events.html
```

## Map a codebase

Ask your agent to use Codebase Visualiser. For example, “Map this repository and show me what happens when a user logs in.”

The agent surveys the code, traces the relevant paths and builds one HTML file you can open offline. Expand groups, search, follow relationships and play a flow step by step. Verified relationships quote the source line behind them, and inferred ones are marked. The map is a snapshot, so ask the agent to update it when the code changes.

To see a small map, build the bundled example from the repository root and open the page in a browser.

```sh
node skills/codebase-visualiser/scripts/build.mjs skills/codebase-visualiser/assets/example.json map.html --root skills/codebase-visualiser
```

The [graph format](skills/codebase-visualiser/references/graph.md) describes the data behind it.

## Visualise a concept

Ask your agent to use Concept Visualiser. For example, “Show me the flow of CI/CD” or “Visualise the system design of a URL shortener.”

The agent decides what the picture should say and writes a short JSON description. The script places the parts, routes the arrows and warns about pictures that will be hard to read. The HTML page is an endless canvas you can pan and zoom, so a picture can be as large as the subject needs, and a board can hold several pictures. Pictures with an order get Back and Next, which move the view to each step. See the [picture format](skills/concept-visualiser/references/format.md), or draw a bundled example from the repository root.

```sh
node skills/concept-visualiser/scripts/draw.mjs skills/concept-visualiser/assets/examples/ci-cd.json ci-cd.html
```

## Design a background

Ask your agent to use Background Designer. For example, “Design a hero background for my sleep app” or “This page looks flat. What should its background be?”

The agent decides whether the page needs plain colour, a gradient, soft folds, a pattern, an illustrated scene, a photo or a framed stage, then builds it around the text. Two scripts help: one builds and checks colour palettes, and the other measures a screenshot to confirm that text can be read on it.

```sh
node skills/background-designer/scripts/palette.mjs ramp "#93C5FD"
```

Open the pages in `skills/background-designer/assets/examples/` in a browser to see four of the techniques.

## Website

The site in [`website/`](website/README.md) lists every skill with its install command. It is a standalone Astro project.

## Add a skill

From `skills/`, run `skills init your-skill-name` with the Vercel CLI. Keep its instructions, references and runtime resources together in that directory. From the repository root, verify discovery with `skills add . --list` before publishing.
