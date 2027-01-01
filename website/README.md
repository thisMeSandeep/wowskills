# WowSkills website

A standalone Astro site that lists the skills and gives people the command to install each one with Vercel's [Skills CLI](https://github.com/vercel-labs/skills). It reads nothing outside this folder, so it can be deployed or moved on its own.

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # type check
npm run build    # static files in dist/
```

Needs Node.js 22.23.4 or later. Host `dist/` at the root of a domain. Vercel and Netlify supply the site's address by themselves; elsewhere, set `SITE_URL` when building so the canonical links and social image are right.

## Editing

- `src/data/skills.ts`: the skills, their descriptions, example requests and samples. Add an entry here when the collection gains a skill, and a picture for its card in `src/components/SkillCard.astro`.
- `src/data/install.ts`: the install command, the repository it downloads from and the list of agents.
- `public/samples/` and `src/assets/shots/`: real output from the skills, copied in. `src/data/samples.json` holds the track lengths, waveforms and picture sizes.
- `scenes/`: the Art Forge scenes behind the hero, for changing and rendering again.
- `src/styles/quiet-ui.css`: a copy of the Quiet UI stylesheet. Put changes in `site.css` or in a component.
