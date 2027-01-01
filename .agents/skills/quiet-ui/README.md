# Quiet UI

Teaches an AI coding agent to build minimal, clean, sleek UI components, and the pages made from them. The user comes first, the frame stays quiet, and colour points at what matters:
- Pages built around the questions people arrive with. Tables sort by any column, search as you type with matches marked, and open on what needs action.
- Colour for anything urgent or different, and headings clearly larger than their content.
- Neutral chrome, with depth from small tone steps and hairline borders instead of shadows.
- Nested "frame" cards, pill controls and tinted status badges.
- One sans-serif at two weights, generous whitespace, and motion that confirms rather than performs.

Most design skills describe a landing page. This one starts from the building blocks: buttons, fields, badges, cards, stat tiles, charts, tables, menus and dialogs. It then shows how to compose them into landing pages, dashboards, settings, docs, auth and pricing pages. Works in plain CSS and in Tailwind v3/v4, including shadcn/ui, with light, dark and a warm paper tone.

Open `assets/demo.html` to see every component, with theme and tone switches. `assets/examples/landing.html` and `assets/examples/dashboard.html` are complete pages built only from the components. `assets/examples/showcase.html` is a small finance screen with one vivid chart.

## What's inside

```
quiet-ui/
├── SKILL.md                      the rules: eight principles, surface ladder, values, workflow, checklist
├── references/
│   ├── usability.md              how pages must behave, a hands-on test, and a TanStack Table recipe
│   ├── components.md             anatomy, markup and states for each component
│   ├── patterns.md               composing components into landing, dashboard, settings, docs, auth, pricing pages
│   └── tailwind.md               v4/v3 setup, class recipes, shadcn mapping, chart-library settings
└── assets/
    ├── quiet-ui.css              canonical tokens + components (light, dark, warm)
    ├── quiet-table.js            sort, search and filter for plain HTML tables
    ├── tailwind-v4.css           Tailwind v4 preset (@theme colours, radii, shadows)
    ├── tailwind-v3-plugin.js     Tailwind v3 plugin with the same names
    ├── demo.html                 reference sheet of every component
    └── examples/
        ├── showcase.html         a small finance screen, one vivid chart
        ├── landing.html          a full marketing page
        └── dashboard.html        a full app dashboard
```

## Install

Part of the [peacedesigns](../../README.md) collection.

```bash
npx skills add thisMeSandeep/peacedesigns --skill quiet-ui
```

Add `-g` to install it for every project, or `-a claude-code` (`cursor`, `codex`, …) to pick an agent. Without the CLI, copy this folder into your agent's skills directory (`~/.claude/skills/` for Claude Code, `.agents/skills/` for most others).

## Use it without an agent

The CSS works on its own:

```html
<link rel="stylesheet" href="quiet-ui.css">
<body class="q-root">
  <button class="q-btn q-btn--primary">Get started</button>
  <button class="q-btn">Read the docs</button>
  <span class="q-badge q-badge--success"><span class="q-dot"></span>Running</span>

  <a class="q-frame" href="#">
    <div class="q-frame__stage">…a preview…</div>
    <div class="q-frame__body">
      <h3 class="q-h4">Task card</h3>
      <p class="q-desc">A checklist that folds into one line.</p>
    </div>
  </a>
</body>
```

Add `class="dark"` (or `data-theme="dark"`) to any ancestor for dark mode, and `data-tone="warm"` for the warm paper tone.

Tailwind v4:

```css
@import "tailwindcss";
@import "./tailwind-v4.css";   /* with quiet-ui.css beside it */
```

```html
<button class="inline-flex h-9 items-center rounded-full bg-q-primary px-3.5 text-sm font-medium
               text-q-on-primary shadow-q-primary hover:bg-q-primary-hover">Get started</button>
<div class="rounded-q-lg border border-q-line bg-q-surface p-5">A quiet card</div>
```
