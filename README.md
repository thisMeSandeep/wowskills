# WowSkills

A collection of portable agent skills. Each folder under `skills/` is independently installable with the Vercel Skills CLI.

| Skill | What it makes | Runtime |
| --- | --- | --- |
| [Music Forge](skills/music-forge/SKILL.md) | Original instrumental music, editable JSON scores and stereo WAVs | Node.js 18+ with no third-party modules |
| [Art Forge](skills/art-forge/SKILL.md) | Procedural illustrations, editable JSON scenes and PNGs | Node.js 18+ with no third-party modules |

## Install

List the available skills, install one skill, or select the entire collection.

```sh
npx skills add thisMeSandeep/wowskills --list
npx skills add thisMeSandeep/wowskills --skill music-forge
npx skills add thisMeSandeep/wowskills --skill art-forge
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
node skills/art-forge/scripts/render.mjs skills/art-forge/assets/stillwater.json lake.png
```

See the [scene format](skills/art-forge/references/scene.md) for colors, composition, layers and seeds. Render images and audio separately to pair an original cover with a track.

## Add a skill

From `skills/`, run `skills init your-skill-name` with the Vercel CLI. Keep its instructions, references and runtime resources together in that directory. From the repository root, verify discovery with `skills add . --list` before publishing.
