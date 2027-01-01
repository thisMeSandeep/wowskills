---
name: quiet-ui
description: >-
  Build UI components, and the pages composed from them, in the "quiet UI" style: the minimal, clean, sleek look of modern SaaS and developer tools. Usability comes first: pages answer what the user came for, tables sort, search and filter, and colour points at what needs attention while the frame stays neutral. Covers frame cards, pill buttons, status badges, stat tiles, charts, tables, sidebars, menus, forms, pricing and bento grids, and how they combine into landing pages, dashboards, list and detail pages, settings and docs, in plain CSS or Tailwind v3/v4 (including shadcn/ui). Use it whenever someone asks for a minimal, clean, sleek, calm, airy, premium or less cluttered interface, a SaaS landing page, dashboard, admin panel or product page, or components that look like a polished component library. Also use it to make an existing UI cleaner or easier to use, or to match a screenshot of a light, low-shadow design with lots of whitespace, even if the style is never named.
license: MIT
metadata:
  collection: peacedesigns
  version: "1.1.0"
---

# Quiet UI

A quiet frame for vivid content, built around the person using it. Backgrounds, cards, buttons and navigation stay neutral, nearly flat and generously spaced. Colour is saved for the things that carry meaning: a chart line, a status, a delta, a brand logo, one standout moment per page. That restraint has a purpose: when the frame is quiet, whatever needs attention stands out. Depth comes from tiny tone steps and hairline borders, not drop shadows. Type is a single sans-serif at two weights, and size does the work of hierarchy.

What it **isn't**:
- **Not a skin.** A beautiful table that can't be sorted or searched is unfinished. How it works comes before how it looks.
- **Not flat-grey corporate.** It has colour, just not in the chrome. Anything urgent or different must be coloured.
- **Not glassmorphism.** There's no frosted layering. The only blur is the sticky nav.
- **Not neumorphism, and not skeuomorphism.** Nothing is extruded or lit.
- **Not brutalism.** Borders are whispers, not statements.

## Files

| File | What it is | When to open it |
|---|---|---|
| `assets/quiet-ui.css` | Canonical tokens and every component, light, dark and warm | Always: copy it in, or read the section for the part you're building |
| `references/usability.md` | How pages must behave: the user's questions, lists and tables, attention colour, navigation, forms, a hands-on test, and a tested React table | **Before building any product page**, and whenever there is a list or table |
| `references/components.md` | Anatomy, markup and states for each component | When building a specific component |
| `references/patterns.md` | How components combine into sections and whole pages (landing, dashboard, settings, docs, auth, pricing) | When building more than one component, or any full page |
| `references/tailwind.md` | v4 preset, v3 plugin, class recipes, shadcn mapping, chart-library settings | When the project uses Tailwind or shadcn/ui |
| `assets/tailwind-v4.css`, `assets/tailwind-v3-plugin.js` | Drop-in Tailwind presets | Tailwind projects |
| `assets/quiet-table.js` | Sort, search as you type, marked matches and filters for a plain HTML table | Any list or table on a page without a framework |
| `assets/demo.html` | Reference sheet of every component, with theme and tone switches | To see the target, or to copy a pattern |
| `assets/examples/showcase.html` | A small finance screen: neutral frame, one vivid chart | To see how much colour one loud moment can carry |
| `assets/examples/landing.html`, `assets/examples/dashboard.html` | Whole pages composed only from the components | To see how pieces combine at page scale |

## Components first

Pages are compositions. If every component is right, any page built from them mostly looks right. Whether it *works* depends on knowing what the user came for (principle 1). The skill works in three layers, and you should think in the same order:

1. **Tokens**: surfaces, text ramp, lines, radii, shadows, motion. One source of truth in `quiet-ui.css`.
2. **Components**: button, badge, field, card, frame, stat, table, menu… Each is built only from tokens and has every state.
3. **Patterns**: sections and pages, built only from components and the spacing rules.

Never style a page directly. If a page needs something new, design it as a component first (see "Designing a component that isn't here"), then place it.

## The eight principles

### 1. The user first
Nobody should struggle to work or find their way. This comes before every visual rule below; when they conflict, the user wins.
- **Start with their questions.** Before styling, write down who opens the page, the two or three questions they bring, and what they do next. The layout answers those, in that order.
- **Lists are for finding.** They open in a useful order (what needs action, or newest first), sort by any column, filter as you type with the matches marked, and can be searched by the things people say out loud, especially names.
- **No dead controls.** Every chip, header, search field and switch on the page works, or it isn't there.
- **Point at what matters.** Whatever needs action is coloured and near the top.

The full requirements are in `references/usability.md`. Read it before building a product page.

### 2. Quiet frame, vivid content
The chrome is greyscale: page, cards, nav, inputs, secondary buttons, dividers. Colour appears only where it means something:
- **Data:** chart series, legend swatches, share bars.
- **Attention and state:** critical, overdue, failed, running, +5.2%, an unread count.
- **Identity:** people's avatars, teams and types that must be told apart, brand and integration logos.
- **Moments:** one tinted quote, a glow behind the hero, a gradient CTA band. At most one or two per page.

This works both ways. **Colour without meaning is noise, and meaning without colour is a bug.** If something needs attention, or has to stand apart from its neighbours, it gets a colour: status hues for urgency, a fixed identity hue (`data-hue`) for each person or type.

The default primary button is **ink** (near-black, inverted in dark mode), not a brand colour. That single choice keeps the frame quiet. A brand colour may take the primary CTA instead (`q-btn--accent`), but then it's the only coloured control in the frame.

### 3. Depth from tone, not shadow
Surfaces are separated by small lightness steps (2–4%) plus a 1px translucent hairline. Shadows are reserved for things that **float above** the page: menus, popovers, dialogs, toasts, and the ambient lift under a single hero object or CTA band. Cards at rest have **no shadow**.

**Alternate tone as you nest.** Each container is one step away from its parent:

```
page (white) → card (white + hairline) → panel/stage (grey) → stat tile (white) → …
app canvas (grey) → sheet or card (white) → panel (grey) → tile (white)
```

If two nested surfaces share the same tone and neither has a hairline, they merge. If they differ by more than a step, the UI looks patchy.

### 4. The frame card
The signature container is an outer surface with a thin padding (6px) holding an inset **stage**: a grey, hairlined, rounded area that shows the visual (a preview, chart, icons, a price). The **caption** (title and grey description) sits below the stage, on the outer surface. Radii are **concentric**: stage radius = frame radius − padding (20 − 6 = 14px). It makes anything look curated, like an object placed on a tray. Use it for feature grids, component galleries, pricing, integrations and template pickers.

### 5. Type carries the hierarchy
- **One family:** Inter by default (Geist or another neutral grotesk also work), plus a mono for code and commands.
- **Two weights:** 400 and 500. Headlines are **500, not bold**. 600 is only for the wordmark. Never 700+ in UI.
- **A heading is always larger than its content.** Weight stays at 500, so size has to show the structure at a glance. Content is 13–15px, so the page title is 28–34px (`q-h2`), card and section titles 20px (`q-h3`), and small captions 16px (`q-h4`). Never set a heading at the size of the text under it.
- **Large sizes, tight tracking:** display 68px at −0.04em, marketing section headings 46px at −0.032em, page titles at −0.028em, card titles at −0.017em.
- **The two-tone pair:** a near-black title (`--q-text`) over a grey description (`--q-text-3`). It repeats everywhere: cards, list rows, FAQ, footer, settings rows.
- **Numbers are tabular**, so columns and counters don't jitter.
- **Comfortable reading:** body line-height 1.5–1.6, centered paragraphs capped at about 560px.

### 6. Tight inside, loose between
Spacing does the grouping, so borders don't have to:

| Relationship | Space |
|---|---|
| Icon ↔ label, badge ↔ text | 6–8px |
| Inside a control | 12–14px horizontal |
| Items in a grid of cards | 12–16px (tight, so the grid reads as one object) |
| Card padding | 16–20px |
| Section heading ↔ its content | 40–64px |
| Section ↔ section (marketing) | 80–144px (`--q-section`) |
| Block ↔ block (app pages) | 12px between cards, 28–32px under the page header |

### 7. Pills for controls, soft rectangles for containers
- **Pills (999px):** buttons, badges, chips, tabs and segmented controls, the search pill, the nav group.
- **Rounded rectangles:** fields 8px, menus and panels 12px, cards 16px, frames 20px, bands 28px.
- **Every nested radius is concentric:** the inner radius equals the outer radius minus the padding between them. A menu item is 8px inside a 12px menu with 4px padding.

### 8. Motion that confirms
- **Duration and easing:** 150–250ms, ease-out (`--q-ease`).
- **What moves on hover:**
  - A fill steps one tone (`--q-fill` → `--q-fill-2`).
  - A hairline darkens (`--q-line` → `--q-line-2`).
  - An arrow nudges 2px (`.q-nudge`).
  - An interactive card gains `--q-sh-sm`.
- **What moves on press:** a 2% scale-down.
- **Selection:** a segment becomes a white tile, a tab underline grows from the center, a switch knob slides.
- **What doesn't move:** layout, font weight, size. No bounces, no long fades.
- **Reduced motion:** everything stops under `prefers-reduced-motion`.

## The surface ladder

| Level | Token / look | Used for |
|---|---|---|
| **Canvas** | `--q-bg` (white; warm `#f6f5f1`) | Marketing pages |
| **App canvas** | `--q-sunken` on `.q-app` | Dashboards and tools: grey canvas, white work surfaces |
| **Surface** | `--q-surface` + `--q-line` hairline, no shadow | Cards, frames, tables, sheets |
| **Sunken** | `--q-sunken`, often + hairline | Frame stages, chart panels, code, empty states, boxed FAQ page |
| **Fill** | `--q-fill` (→ `--q-fill-2` on hover) | Secondary buttons, badges, chips, tracks, segmented wells, hover rows |
| **Lifted** | `--q-surface` + `--q-sh-xs` + 1px line | The selected segment, the current sidebar item on a grey shell, icon tiles |
| **Floating** | `--q-raised` + hairline + `--q-sh-md` | Menus, popovers, data tooltips, toasts |
| **Modal** | `--q-raised` + `--q-sh-lg` | Dialogs |
| **Ambient** | `--q-sh-ambient` | One hero object or CTA band per page |

**Selection lifts one level** (fill → lifted). **Hover steps one tone.** **Disabled drops to 45% opacity.**

## Exact values

Take these from `assets/quiet-ui.css`; they're listed here so you can recognize and check them.

- **Neutrals (light):**
  - Page `#ffffff`, sunken `#f7f7f8`, fill `#f2f2f4`, fill-2 `#e9e9ec`.
  - Lines: `rgba(18,18,24,.08)` and `.14`.
  - Text `#18181b`, text-2 `#3f3f46`, text-3 `#66666f` (5.7:1), text-4 `#a0a0a8` (disabled and decoration only).
- **Dark:**
  - Page `#0a0a0b`, surface `#121214`, sunken `#0e0e10`, raised `#1a1a1d`.
  - Lines are white at 8% and 14%.
  - Text `#f4f4f5` / `#a1a1aa`.
  - The primary inverts to light ink.
- **Warm tone** (`data-tone="warm"`): paper page `#f6f5f1` with lighter `#fcfbf8` surfaces and warm-tinted ink and lines.
- **Accent:** `#2563eb`. Status: success `#16a34a`, warning `#f59e0b`, danger `#dc2626`, each with an `-ink` shade for text on tints.
- **Data palette, in order:** blue `#3b82f6`, violet `#8b5cf6`, pink `#ec4899`, lime `#84cc16`, teal `#14b8a6`, amber `#f59e0b`.
- **Size:** controls 36px (30 small, 44 large), growing to 44px on touch screens. Card padding 20px, frame padding 6px.
- **Radius:** 6 / 8 / 12 / 16 / 20 / 28px, and pills.
- **Type:** Inter 15px body. Display 40–68px, H1 32–46px, H2 28–34px, H3 20px, H4 16px, all at 500 weight with negative tracking.
- **Shadows** (all faint and wide): `xs` 1px contact, `sm` hover, `md` floating, `lg` dialogs, `ambient` for one hero object.
- **Motion:** 160ms / 240ms, `cubic-bezier(.2,0,0,1)`.
- **Focus:** a 2px accent outline, offset 2px, on `:focus-visible` only. Fields add a soft 3px accent ring.

## Colour

- **Neutral ramp:** all greys come from the tokens. Don't introduce `#ccc`, `#eee` or `gray-200`.
- **Primary = ink.** Brand colour goes in `--q-accent`, used for links, focus, switches, selected data and, optionally, the main CTA.
- **Attention gets a colour, always:** danger for act now, warning for act soon, accent for new or in progress, success for fine, grey for what no longer matters. The few rows that need someone now also take `data-attention`.
- **Identity hues are stable:** `data-hue="1"` to `"6"` on avatars, badges and tinted tiles, worked out from an ID, so a person has the same colour on every page.
- **Status is always tinted:** a pale fill (`--q-tint-*`, about 11% of the hue mixed into the surface) with a darker ink of the same hue. Never white text on solid green or red for a badge. Solid colour is for dots, bars and lines only.
- **Data colours** follow the palette order, so the same series has the same colour everywhere on the page. Use at most 4–5 series in one chart. Neutral "rest of data" uses `--q-fill-2`.
- **One loud moment per page or screen:** a tinted quote with a single bold shape, a soft glow behind the hero, a gradient-washed CTA band, a coloured pricing stage. Make it a large, simple shape, not many small decorations.
- **Tone:** `data-tone="warm"` gives a cozy, paper-like version; the default is cool-neutral. Pick one per product.

## Workflow

1. **Look at the project.** Plain HTML/CSS, CSS modules, Tailwind (which version?), shadcn/ui, a chart library? Match what's there.
2. **Write down the user's questions** (principle 1) and what the data has to answer them with. For a product page, read `references/usability.md` now.
3. **Install the tokens once.**
   - **Plain CSS / CSS modules / CSS-in-JS:** copy `assets/quiet-ui.css` and import it globally. Use the `.q-*` classes directly, or read the tokens (`var(--q-…)`) from your own component styles.
   - **Tailwind:** follow `references/tailwind.md` §1. **shadcn/ui:** map its theme variables to the tokens (§3) before touching components.
   - **One file only** (a snippet, an artifact): inline the token blocks plus only the component sections you use.
4. **Decide the canvas model.** Marketing pages use a white page with grey stages inside cards. Apps and dashboards use a grey `.q-app` canvas with white cards or one white sheet. Use warm tone only if the brand is warm.
5. **Build each component** from its entry in `references/components.md`. Decide its ladder level, use the existing class or tokens, and add **every state**: rest, hover, active, focus-visible, disabled, plus selected, checked, invalid, loading and empty where they apply.
6. **Compose** with `references/patterns.md`: apply the spacing rhythm, tone alternation, one primary per region and the colour budget per screen.
7. **Dark mode and tone** come from the tokens alone (`.dark` / `[data-theme="dark"]`, `[data-tone="warm"]`). Don't write per-component overrides.
8. **Use it, then check it.** Run the page and do the hands-on test in `usability.md` §7: sort, search a name, filter, clear, open and go back. Then go through the checklist below, in light and dark mode and at 390px wide.

## Designing a component that isn't here

Work it out from the anatomy:

1. **Container:** is it on the page (surface + hairline), inside a card (sunken panel), or floating (raised + shadow)? Step one tone from its parent.
2. **Content:** a title in ink at 500, meta in text-3 at 400. Numbers tabular. Icons 16px outline in `currentColor`, usually text-3.
3. **Colour:** does any part carry meaning (state, series, identity)? Only that part gets colour, as a tint, swatch, dot or line.
4. **Actions:** at most one primary, others secondary, outline or ghost. Destructive actions use the danger tint until confirmed.
5. **Shape:** a control is a pill. A container gets the radius of its size class, concentric with anything inside it.
6. **States:** hover steps tone, selection lifts, focus shows the ring, disabled is 45% opacity, loading uses a skeleton or spinner in place of the content, and empty gets an icon tile, a title, a one-line reason and an action.

Worked examples:
- **Kanban card:** a white surface card (12px radius, 12px padding) on a grey column (sunken, 16px radius). Title 14/500, meta row of tinted badge + avatars + due date in text-3. Dragging adds `--q-sh-md` and a 1° rotation.
- **Command palette:** a dialog (`q-dialog`) whose top is a borderless 48px search input with a hairline under it. Below it, a `q-menu`-style list with group labels and kbd hints. The active row gets the fill.
- **File upload:** a sunken panel with a dashed `--q-line-2` border (12px radius), a centered icon tile, "Drop files or browse" (browse as a link), and the size limit in text-3. Uploading rows are list rows with a progress bar.
- **Timeline / activity feed:** list rows with a 28px tinted icon tile per event type and a 1px `--q-line` vertical rule joining the tiles.
- **Date picker:** a popover with the segmented control for month/year. Day cells are 32px squares with an 8px radius: hover is the fill, today has an ink outline, the selected day is the ink primary.
- **Stepper / onboarding:** a numbered `q-badge` per step. Completed steps get the success tint with a check, the current step is ink and solid, upcoming steps are the outline badge. A line connects them.

## Composing pages

See `references/patterns.md` for full recipes. The short version:
- **Landing:**
  1. Banner and sticky nav.
  2. Hero: announce pill, display headline, lead, two buttons, then the product itself in an ambient frame with a faded bottom.
  3. Logo strip.
  4. Features: a split head, then a bento of frame cards.
  5. Proof: a tinted quote and a stats row.
  6. Pricing.
  7. FAQ.
  8. CTA band.
  9. Footer.
- **Dashboard:** grey canvas, sidebar, then a white sheet or cards holding, in order:
  1. Page header with period control and actions.
  2. KPI row.
  3. Chart card(s).
  4. Table card, sortable and searchable, opening on what needs action.
  5. Activity and empty states.
- **Settings:** sections of rows, with label and description on the left and the control on the right, separated by hairlines inside one card per group. The save bar appears only when something changes.
- **Docs:** three columns: sidebar nav, prose (65ch, 16px/1.7), and an on-this-page list. Code in `q-code`, callouts as tinted panels.

## Adapting to a brand

- **Accent:** change `--q-accent`, `--q-accent-hover`, `--q-accent-ink` (and the dark versions). Check white-on-accent contrast is at least 4.5:1. If it isn't, darken the accent rather than lightening the text.
- **Primary CTA in brand colour:** use `q-btn--accent` for the main CTA and keep everything else neutral.
- **Font:** any neutral grotesk (Inter, Geist, General Sans; Plus Jakarta Sans suits the warm tone). Keep 400/500 and the negative tracking on large sizes. Avoid display faces with strong personality.
- **Temperature:** cool-neutral by default; `data-tone="warm"` for a softer product. Don't tint the greys with the brand hue.
- **Logos and illustrations** are content, so they may be fully coloured. Keep them inside icon tiles or frame stages.

## Mistakes that fail the user

- **A table that only displays.** No sorting, no search, rows in database order. People can't get to the oldest item or to one person's work.
- **Search that waits for a button,** ignores the people columns, or doesn't show why a row matched.
- **Controls for show:** filter chips that change colour and nothing else.
- **Grey where it matters:** "Critical" or "Overdue" in the same grey as "Closed", or a page of people with identical grey avatars.
- **Headings the size of the content:** a 14px card title over 14px text. Everything reads as one block.

## Mistakes that break the look

- **Shadows on resting cards.** A card with `0 4px 12px rgba(0,0,0,.1)` looks like a 2018 template. Use a hairline and a tone step. Shadows are for floating things.
- **Colour in the frame:** coloured nav bars, tinted card backgrounds everywhere, several brand-coloured buttons, coloured section backgrounds back to back. The frame must stay neutral so content can be loud.
- **Bold headings.** 700-weight headlines make the page shout. Use 500 with tight tracking and make them larger instead.
- **Solid status pills** (white text on solid green, red or amber). Use the tint with a darker ink.
- **Same-tone nesting** with no hairline (a white tile on a white card), or a jump of several tones (a dark grey panel in a white card).
- **Mismatched radii:** a 4px button beside pill buttons, or a 16px stage inside a 16px card with 6px padding (it should be 10px).
- **Uniform spacing:** the same 24px gap everywhere flattens the hierarchy. Keep it tight inside a group and loose between groups.
- **Faint text:** light grey (`#a0a0a8`) for descriptions or labels looks elegant and fails contrast. Readable text is text-3 or darker; text-4 is for disabled and decorative bits.
- **Decoration for its own sake:** stock illustrations, blob backgrounds, gradients on buttons, icons in every heading, emoji as icons. Show the product instead.
- **Dense chrome:** borders on every row and column, boxes inside boxes inside boxes. Remove a border before adding one, and let whitespace group things.
- **Charts with heavy axes:** dark axis lines, gridlines at 20%, legends with borders, a different colour for every bar. Use gridlines at 6%, no axis lines, small grey ticks, one or few series colours, and rounded bars over a fill track.

## Checklist before you hand it over

**It works for the user**
- [ ] The user's main questions are answered on arrival or within one action
- [ ] Every list opens in a useful order, sorts by its columns both ways, searches as you type (names included) with matches marked, and filters by status and person
- [ ] A search with no matches says so and offers to clear
- [ ] Everything that needs attention is coloured and near the top; people and types have stable colours; colour is always paired with a word or icon
- [ ] Every control does something; you ran the page and tried them

**It looks right**
- [ ] The frame is neutral; every coloured thing carries meaning (data, state, identity) or is the page's one loud moment
- [ ] Resting cards have no shadow; nested surfaces alternate one tone step; floating layers have the right shadow level
- [ ] Every heading is clearly larger than the content under it (page 28–34px, card 20px, caption 16px)
- [ ] One type family, weights 400/500 only, headlines with negative tracking, numbers tabular
- [ ] The two-tone title/description pair is used consistently
- [ ] Spacing is tight inside groups and loose between them; card grids use 12–16px gaps
- [ ] Controls are pills; container radii are concentric
- [ ] One primary action per region; status uses tinted badges; deltas are tinted pills
- [ ] Hover, active, focus-visible, disabled, selected, invalid, loading and empty states are all styled
- [ ] Values come from tokens; no stray hex greys or new shadows
- [ ] Dark mode and warm tone work by toggling `.dark` / `data-tone="warm"` alone
- [ ] Text contrast is at least 4.5:1 (text-3 passes on every surface); icon-only buttons have `aria-label`; switches use `role="switch"` + `aria-checked`; tabs use `aria-selected`; charts have a text alternative
- [ ] Touch targets are at least 44px on coarse pointers (the tokens grow automatically); inputs use 16px text on touch
- [ ] Motion turns off under `prefers-reduced-motion`
- [ ] It works at 390px wide: grids collapse, tables scroll inside their card, nothing scrolls the page sideways
