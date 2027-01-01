# Component catalogue

Anatomy, markup and states for each component in `assets/quiet-ui.css`. Read the entry for the component you're building. For one that isn't listed, use the closest entry together with "Designing a component that isn't here" in SKILL.md. `assets/demo.html` shows every entry rendered.

Ladder levels, lowest to highest: **canvas** → **surface** (white + hairline) → **sunken** (grey stage or panel) → **fill** (grey control) → **lifted** (white + xs shadow + line) → **floating** (raised + md shadow) → **modal** (lg shadow). Nested containers alternate one tone step.

## Contents
- Foundations: root, type, layout, icons, focus
- Actions: button, link, arrow nudge
- Labels: badge, delta, dot, eyebrow, announce pill, kbd, chip, icon tile, avatar, identity hue, search match
- Form controls: field, search, select, textarea, checkbox and radio, switch, segmented control, tabs, slider
- Containers: card, frame, panel, stat tile, metric
- Collections: list, table, sort header, toolbar, accordion
- Code: command line, code block
- Navigation: banner, top bar, sidebar, breadcrumbs
- Overlays: menu, popover, tooltip, dialog, toast
- Feedback: progress, meter, skeleton, spinner, empty state
- Data display: legend, swatch, bars, plot, chart rules
- App and content blocks: settings rows, save bar, or divider, prose, callout, on-this-page list
- Page blocks: section head, hero, glow, logo strip, bento, quote, pricing, band, footer, fades

---

## Foundations

- **`.q-root`** on `<body>` or the app root sets the page colour, font, 15px/1.55 base and font smoothing. Add **`.q-app`** for a grey app canvas.
- **Type classes:**

  | Class | Size / weight | Use |
  |---|---|---|
  | `q-display` | 40–68px / 500, −0.04em | Hero headline, once per page |
  | `q-h1` | 32–46px / 500, −0.032em | Marketing section headings |
  | `q-h2` | 28–34px / 500, −0.028em | Page titles in apps, band headings |
  | `q-h3` | 20px / 500, −0.017em | Card, section, table and dialog titles |
  | `q-h4` | 16px / 500 | Frame captions, empty states, small cards |
  | `q-lead` | 16–18px, text-3 | The paragraph under a heading |
  | `q-body` | 15px/1.6, text-2 | Long prose |
  | `q-desc` | 14px, text-3 | Descriptions under titles |
  | `q-small` / `q-micro` | 13px / 12px, text-3 | Meta, captions, helper text |

  A heading is always larger than the text it introduces. Row titles and names are content, so they use `q-list__title` or `q-cell-strong` at 14px or less.

  Modifiers: `q-muted` (text-3), `q-faint` (text-4, decoration only), `q-mono`, `q-num` (tabular numbers), `q-clamp-1`, `q-clamp-2`, `q-sr` (visually hidden).
- **Layout helpers:**
  - `q-container`: max 1200px plus gutters.
  - `q-section`: vertical section padding; adjacent sections don't double up.
  - `q-stack` / `q-row`: column or wrapping row, with gap set by `--gap`.
  - `q-grid`: auto-fill columns, minimum width set by `--min` (default 280px). Add `q-grid--fit` to stretch a few items across the row.
  - `q-spacer`, `q-divider`.
- **Icons** (`q-icon`): outline icons on a 24px grid, 16px, stroke 1.75, `currentColor`. Lucide is the native match; Tabler and Heroicons outline also work. Sizes: 16px in buttons, menus and sidebars; 14px in small controls and badges (12px); 18–24px inside icon tiles. Never emoji, never filled sets.
- **Focus:** every focusable element inside `.q-root` gets a 2px accent outline, offset 2px, on `:focus-visible`. Fields replace it with a border plus a soft ring.

## Actions

### Button `q-btn`

| Variant | Class | Look | When |
|---|---|---|---|
| Primary | `q-btn q-btn--primary` | Ink pill, faint lift shadow | The one main action in a region |
| Secondary | `q-btn` | Grey fill | The companion to a primary ("Book a demo", "Cancel" in a hero) |
| Outline | `q-btn q-btn--outline` | White, hairline, xs shadow | Toolbars, table actions, dense rows, inside grey stages |
| Ghost | `q-btn q-btn--ghost` | Text-3, fill on hover | Low-stakes actions, icon buttons in bars, "Log in" in a nav |
| Accent | `q-btn q-btn--accent` | Brand-coloured pill | The brand CTA, when the brand wants colour. Replaces primary; don't use both |
| Danger | `q-btn q-btn--danger` | Danger tint, danger ink | Destructive actions, and the confirm button of a delete dialog |

- **Sizes:** `--sm` (30px, 13px text), default (36px, 14px), `--lg` (44px, 15px; hero and band CTAs). `--icon` makes it a circle, `--square` gives an 8px radius (for toolbars), `--block` makes it full width. On coarse pointers every size grows and gains an invisible hit area.
- **States:** hover steps the fill one tone; active scales to .98; focus-visible shows the ring; disabled is 45% opacity with `not-allowed`.
- **Loading:** keep the width, swap the label for `<span class="q-spinner">` plus "Saving…", and set `aria-busy="true"`.

```html
<a class="q-btn q-btn--primary q-btn--lg" href="/signup">Start for free <svg class="q-icon q-nudge">…arrow…</svg></a>
<a class="q-btn q-btn--lg" href="/demo">Book a demo</a>
<button class="q-btn q-btn--ghost q-btn--icon" aria-label="More actions">…dots…</button>
```

Pairing rule: primary + secondary (marketing), primary + outline (apps), primary + ghost (dialogs). Never two primaries side by side.

### Link `q-link`
Ink, weight 500, with a faint underline that darkens on hover. `q-link--plain` is a grey text link with no underline (footer, "View all"). `q-link--accent` is for inline links in prose.

### Arrow nudge `q-nudge`
Put it on an arrow icon inside a button, link or announce pill. It slides 2px right on hover. This is the main signature micro-interaction, so use it on forward-moving actions only.

## Labels

### Badge `q-badge`
A 22px pill with 12px/500 text and tabular numbers.
- **Neutral** (default): grey fill, text-3. Use for counts, "Draft", "Idle".
- **Outline** `--outline`: "New", plan names.
- **Solid** `--solid`: ink, for "Most popular", a tag inside an announce pill, or a count that needs weight.
- **Tinted:** `--accent` (Pro, info), `--success` (Running, Synced), `--warning` (Queued, Review), `--danger` (Failed).
- **Small:** `--sm`, 18px.

Live status: `<span class="q-badge q-badge--success"><span class="q-dot"></span>Running</span>`. Tinted badges are the only way status appears as a label; never white text on a solid colour.

### Delta `q-delta`
A change value beside a metric: `+5.2%` (success tint), `q-delta--down` (danger tint), `q-delta--flat` (grey). It has a 6px radius, not a pill, so it reads as data rather than as a control. Pick the colour by meaning, not by sign: a rising error rate is `--down` even though the number went up.

### Dot `q-dot`
A 6px status dot. Set its colour with `style="--_c: var(--q-warning)"`. `q-dot--live` adds a slow pulse; use it for one live thing per screen.

### Eyebrow `q-eyebrow`
A quiet grey pill label above a section heading ("Pricing", "Included with Pro"), optionally with a 13px icon. `q-eyebrow--plain` drops the pill.

### Announce pill `q-announce`
The pill above a hero headline: a solid or tinted badge, a short message, and a nudging arrow. White with a hairline and an xs shadow, darkening on hover. Use one per page.

```html
<a class="q-announce" href="/changelog"><span class="q-badge q-badge--solid">New</span>Live diagrams in every doc<svg class="q-icon q-nudge">…</svg></a>
```

### Kbd `q-kbd`
A 20px key cap: a white tile with an inset hairline and an extra bottom line. Use one per key, or a combined `⌘K`. Put it inside search fields, menu items and tooltips.

### Chip `q-chip`
A 30px white pill with a hairline, for filters and removable tags. As a toggle (`<button class="q-chip" aria-pressed>`) the pressed chip inverts to ink. In a single-select filter group, exactly one chip is pressed. A removable chip ends with a 14px × icon button.

### Icon tile `q-icon-tile`
A rounded square (radius 28% of size) that holds a logo, integration or feature icon. White with an inset hairline and an xs shadow, so it is "lifted". Sizes: `--sm` 28px, default 36px, `--lg` 48px. `--tint` colours it with `--_bg` / `--_c` (for example the success tint and success ink) for event types and feature highlights. Grids of icon tiles make good integration and "works with" visuals.

### Avatar `q-avatar`
A circle with 500-weight initials or an `<img>`. Sizes: `--sm` 26px, default 28px, `--lg` 40px. Give every person a colour with `data-hue="1"` to `"6"`, worked out from their ID so it's the same on every page (`hueOf` in `usability.md` §9). Stacks go in `q-avatars`: a 2px surface ring and a 4px overlap, ending with a `+3` neutral avatar.

### Identity hue `data-hue`
`data-hue="1"` to `"6"` on a `q-avatar`, `q-badge` or `q-icon-tile--tint` sets a tint and a readable ink from the data palette, in every theme. Use it to tell people, teams, types and services apart. It never means urgency: status uses the status badges. On badges avoid 4 (lime) and 6 (amber), which look like success and warning.

### Search match `q-mark`
`<mark class="q-mark">` around the matching letters in a search result: an amber wash behind ink text. Mark every field that was searched, and nothing when the search is empty.

## Form controls

### Field `q-field`
White, with a `--q-line-2` hairline, an 8px radius, 36px tall, 14px text (16px on touch so iOS doesn't zoom) and an xs shadow.
- **States:** hover darkens the border; focus turns the border accent with a 3px soft ring; disabled uses a sunken fill and faint text.
- **Invalid:** `aria-invalid="true"` gives a danger border and ring. Pair it with `q-help q-help--error` and `aria-describedby`.
- **Structure:** a `q-label` (13px/500, ink) sits above, with a `q-help` (13px, text-3) below. Keep the placeholder as an example ("e.g. Northfold Studio"), never as the label.

```html
<label class="q-label" for="ws">Workspace name</label>
<input class="q-field" id="ws" placeholder="e.g. Northfold Studio" aria-describedby="ws-help">
<p class="q-help" id="ws-help">Shown on invoices and invites.</p>
```

**Leading icon or trailing element:** wrap the field in `q-field-wrap` with an `<svg>` before it and a `q-kbd` or `.q-field-end` (a small button) after it. Padding adjusts automatically.

### Search `q-search`
Add it to a field for the filled pill used in navs, sidebars and command bars. It turns white with a ring on focus. Pair it with a ⌘K `q-kbd`.

### Select `q-select`
`<select class="q-field q-select">`: a native select with a theme-aware chevron. For a custom listbox, use a `q-btn--outline` trigger with a chevron that opens a `q-menu` with `role="listbox"` and `aria-selected`.

### Textarea
`<textarea class="q-field">` automatically gets a 12px radius, padding, a 96px minimum height and vertical resize.

### Checkbox and radio `q-check`, `q-radio`
Native 16px inputs: white with a hairline, turning ink when checked (a white check mark, or a ring-style dot for radios). Wrap each in `<label class="q-choice">` so the whole row is clickable. A `<small>` inside the label gives a two-line option (title + description).

### Switch `q-switch`
`<button class="q-switch" role="switch" aria-checked="false" aria-labelledby="…">`. A 34×20 track with a 16px white knob; on, the track fills with the accent. The switch is the one form control that uses the accent colour, because on/off must read instantly. Use it for settings that apply immediately; use a checkbox when there's a Save button.

### Segmented control `q-seg`
A grey pill well (3px padding) holding transparent segments. The selected one becomes a **white lifted tile**: surface, xs shadow and 1px line. It works with `role="tablist"` + `aria-selected`, `aria-pressed`, `role="radiogroup"` + `aria-checked`, or links with `aria-current="page"`. That last form is also the centered pill **nav group**. Modifiers: `--sm` (24px, for chart periods), `--block` (full width, equal segments). It sizes to its content, and on narrow screens it scrolls inside itself.

Use it for 2–5 short, mutually exclusive options: periods (7d / 30d / 90d), views (Grid / List), billing (Monthly / Yearly). For more options, use a select.

### Tabs `q-tabs`
Page-level views under a hairline: 14px/500 text-3 labels, with the selected tab in ink and a 2px ink underline that scales in from the center. Use them under a page title (Overview / Activity / Settings). Use the segmented control instead for in-card toggles.

### Slider `q-range`
`<input type="range" class="q-range" style="--_p: 40%">`. A 4px track with an ink fill up to the thumb and a 16px white thumb. Update `--_p` on `input`. Show the value beside its label in text-3, with tabular numbers.

## Containers

### Card `q-card`
A surface with a hairline, a 16px radius and 20px padding, and **no shadow**.
- `--interactive`: the border darkens and an sm shadow appears on hover. Use it for cards that are links.
- `--flush`: no padding, for lists and tables.
- `--sunken`: a grey card, for empty states and secondary info on a white page.

Header: `q-card-head` puts the title block on the left and actions or controls on the right (a segmented control, a ghost icon button, a switch). Never nest a card directly in a card; use a `q-panel` inside instead.

### Frame `q-frame`, the signature container
An outer surface (20px radius, 6px padding, hairline) containing:
- **`q-frame__stage`**: a sunken, hairlined area (14px radius) that holds the visual: a mini UI, chart, icons, a price block or code. It centers its content and has a 200px minimum height. Put real-looking product UI in it, not illustrations.
- **`q-frame__body`**: the caption below: a `q-h4` title (optionally followed by a `q-badge--outline` "New") and a `q-desc` line (`q-clamp-1` for galleries).
- **`q-frame__corner`** (optional): absolute top-right controls inside the frame, such as a "Pro" badge or a bookmark ghost button. `--left` puts them top-left.

Variants:
- `--warm` / `--cool`: tint the top of the stage with a soft gradient.
- `a.q-frame`: a link frame that gains a hover border and shadow.
- `q-price`: a pricing frame (see "Page blocks").

```html
<a class="q-frame" href="/components/task-card">
  <div class="q-frame__corner"><span class="q-badge q-badge--accent q-badge--sm">Pro</span></div>
  <div class="q-frame__stage">…mini UI on a white, sm-shadow card…</div>
  <div class="q-frame__body">
    <h3 class="q-h4">Task card</h3>
    <p class="q-desc q-clamp-1">A checklist that folds into a single line when it's done.</p>
  </div>
</a>
```

Inside a stage, a mini UI sits on a white surface with a hairline, a 12px radius and the `--q-sh-sm` shadow. This is the one place a resting element gets a shadow, because it represents an object resting on the stage.

### Panel `q-panel`
A grey well (12px radius, 16px padding) inside a card. It holds chart plots, code, previews and grouped stat tiles. `--line` adds a hairline.

### Stat tile `q-stat`
A white tile (8px radius) with a `q-stat__label` (12px text-3, optionally with a `q-swatch` first) over a `q-stat__value` (15px/500, tabular). A `<small>` inside the value holds a unit. Tiles sit in a `q-grid` (`--min: 110px; --gap: 6px`) inside a grey panel, and they double as the chart legend.

### Metric `q-metric`
The headline number of a card: `q-metric__value` (26–32px/500, −0.03em, tabular), then a `q-delta`, and optionally a `q-metric__unit`. A `q-small` label sits above it.

**KPI card:** a `q-card` containing a label row (16px icon + `q-small` text), a `q-metric` with a delta, and a whisper of data under it: a `q-bars q-bars--bare q-bars--spark` sparkline (28px tall), a `q-progress`, or two tinted badges.

## Collections

### List `q-list`
A `<ul>` whose rows are separated by hairlines (no line above the first row). Each row, at least 48px tall, holds:
1. A leading icon tile or avatar.
2. A `q-list__main` block with a `q-list__title` (14px/500) over a `q-list__meta` (13px text-3).
3. A trailing badge, button or ghost icon button.

Modifiers: `--inset` adds 16px side padding, for lists inside a flush card; `--hover` adds a sunken row hover.

### Table `q-table`
- **Wrapper:** `q-table-wrap` (scrolls sideways inside its card on small screens), usually in a `q-card--flush` with a title row above.
- **Header cells:** 36px tall, 12px/500, text-3, no background.
- **Body cells:** 44px tall, 13px text-2, with a hairline under each row except the last.
- **Cell helpers:** `.q-num` or `[data-num]` right-aligns numbers; `.q-cell-strong` puts the row's name in ink at 500.
- **Modifiers:** `--inset` (16px edge padding, for flush cards), `--hover` (sunken row hover).

What a quiet table looks like:
- No vertical lines and no zebra stripes.
- Status as tinted badges.
- A swatch before a name when the row maps to a chart series.
- Shares as thin `q-progress` bars in the series colour.
- Row actions as a ghost icon button in the last column, headed by `<span class="q-sr">Actions</span>`.

**A table is for finding things**, so any table that can grow past about 8 rows sorts, searches and filters. The behaviour is specified in `usability.md` §2, with working versions for plain HTML (§8) and React (§9).

**Attention rows:** `data-attention="danger"` (or `"warning"`) on a `<tr>` adds a faint tint. Use it for the few rows that need someone now, together with a badge that says why.

### Sort header `q-sort`
A `<button class="q-sort">` inside the `<th>`. The arrow follows `aria-sort` on the `<th>`: faint and two-way when unsorted, ink and one-way when active. Only one header has `aria-sort` at a time. In `q-num` columns the arrow sits on the left, so the label lines up with its numbers.

### Toolbar `q-toolbar`
The row between a table's title and its header: a search field first (`q-field-wrap`, up to 320px), then filter chips or `q-select`s, then a ghost small "Clear" that appears only when something is applied. It wraps on narrow screens. The count sits beside the title as a badge and reads "3 of 48" when narrowed.

### Accordion `q-acc`
`<details class="q-acc"><summary>Question</summary><div>Answer</div></details>`. Each row has a hairline under it; the question is 15px/500 ink and the answer 15px text-3. The chevron rotates and the height animates where the browser supports `::details-content`. `--boxed` gives each item its own white rounded row with an inset hairline and an 8px gap. Use boxed rows on a warm or grey page, plain rows on white. Cap the FAQ column at about 720px.

## Code

### Command line `q-command`
One line of copyable code (install commands, CLI examples): a sunken rounded row with mono 13px text, a faint `$` prompt, and a ghost small "Copy" button at the end. When it's clicked, swap the icon to a check and the label to "Copied" for 1.5s.

### Code block `q-code`
`<pre class="q-code"><code>…</code></pre>`: sunken, hairlined, 12px radius, mono 13/1.7. Token colours (`.k` keyword, `.f` function or tag, `.s` string, `.a` attribute, `.c` comment) use the data palette and status inks, so syntax highlighting stays in the family. When using a highlighter (Shiki, Prism), map its theme to the same tokens.

## Navigation

### Banner `q-banner`
A 36px accent-tinted strip above the nav, with one sentence, an inline link and a dismiss ghost icon button. Use it rarely.

### Top bar `q-nav`
A sticky, translucent bar (the page colour at 82% with a blur) with no border until scrolled: toggle `.is-scrolled` once `scrollY > 8`, or use `--line` for a permanent border. Contents, in `q-container q-nav__inner` (60px):
1. `q-brand`: a 22px mark plus a 15px/600 wordmark.
2. `q-nav__links` holding `q-navlink`s: 14px text-3, ink on hover and when current. They hide below 768px; move them into a menu.
3. `q-spacer`.
4. A ghost icon button (theme or search).
5. A ghost small "Log in".
6. A primary small CTA.

An alternative center is a `q-seg` nav group of links with `aria-current`.

### Sidebar `q-sidebar`
For app shells; put it on the grey `.q-app` canvas.
- **Items:** `q-side-item` rows are 32px, with a 16px icon, 14px text-3 and an 8px radius. Hover gives the fill.
- **Current item:** on a grey canvas it becomes a **white lifted tile**; on a white sidebar it gets the fill.
- **Group labels:** `q-sidebar__label`, 12px/500 text-3.
- **Counts:** `q-side-item__count`, right-aligned 12px tabular.
- **Projects:** a `q-swatch` replaces the icon.
- **Order, top to bottom:** brand, search pill with ⌘K, primary items, labelled groups, a spacer, settings, then the user row.

### Breadcrumbs `q-crumbs`
An `<ol>` of 14px text-3 links with faint `/` separators; the current page is ink at 500 with `aria-current="page"`. It sits above the page title.

## Overlays

### Menu `q-menu`
Raised surface, hairline, 12px radius, 4px padding, md shadow, 200px minimum width. It pops in over 160ms from 4px above.
- **Items** (`q-menu-item`): 32px rows (44 on touch) with an 8px radius (concentric), a 16px text-3 icon, the label, and an optional trailing `q-kbd` or `.q-menu-end` hint. Hover and focus give the fill.
- **Group labels and dividers:** `q-menu-label` (12px/500) heads a group; `q-menu-sep` is a full-bleed hairline.
- **Destructive:** `q-menu-item--danger`, always last, after a separator.

Behaviour: `aria-haspopup` and `aria-expanded` on the trigger; arrow keys move between items; Escape and outside clicks close the menu and return focus to the trigger. Position it 6–8px from the trigger.

### Popover `q-popover`
The same surface as a menu, with 14px padding, for richer content: a filter form, a date picker, a user card.

### Tooltip `q-tooltip`
An ink chip with 12px/500 text, a 6px radius, and 5×8 padding. It appears after about 300ms and holds short text only. The data variant `q-tooltip--data` is light (raised + hairline + md shadow) for charts: a `q-micro` date over swatch + label + bold tabular value rows.

### Dialog `q-dialog`
`<dialog class="q-dialog">`: 460px wide, 16px radius, lg shadow, a light dimmed backdrop. It fades and scales from .98 on open.
- **`q-dialog__body`** holds a `q-h3` title and a `q-desc` that states the consequence.
- **`q-dialog__foot`** holds right-aligned actions: ghost Cancel, then the action. For destructive actions, the confirm is `q-btn--danger` labelled with the verb ("Delete folder"), not "OK".

Open it with `showModal()`. Use `<form method="dialog">` for the buttons.

### Toast `q-toast`
A floating raised row with a 12px radius: a 16px status icon in the status colour, the message, then an optional ghost small "Undo". Stack toasts bottom-right (bottom-center on phones), 8px apart, and auto-dismiss after about 5s unless hovered. Use `role="status"`.

## Feedback

- **Progress `q-progress`:** a 6px fill-coloured track with a rounded fill set by `style="--value:64%"`. The fill is ink by default; for data use `--_c` (`var(--q-c1)`, or `var(--q-warning)` near a limit). Add `role="progressbar"` and the `aria-value*` attributes. Put the label and value above it in a row of `q-small` text.
- **Meter `q-meter`:** a stacked share bar. Each `<span style="--value:38%;--_c:var(--q-c1)">` is a segment with a 2px gap, followed by a `q-legend`.
- **Skeleton `q-skeleton`:** a fill-coloured block with a slow shimmer. Match the shapes and sizes of the content it replaces (circle avatars, 12px text lines at varying widths). The shimmer stops under reduced motion.
- **Spinner `q-spinner`:** a 16px ring. Pair it with text ("Syncing 24 files…"). Don't use it for page loads; use skeletons there.
- **Empty state `q-empty`:** centered inside a `q-card--sunken` (or a panel), in this order:
  1. A large icon tile.
  2. A `q-h4` title that names what's missing.
  3. A `q-desc` saying what will appear here and why it's empty.
  4. One primary small action and an optional ghost "Learn more".

  Never leave a region blank.

## Data display

- **Legend `q-legend`:** an inline list of 12px text-3 items, each starting with a `q-swatch` (8px, 2px radius, coloured with `--_c`). Put it top-right in a chart card header, or use stat tiles as the legend below the plot.
- **Bars `q-bars`:** a CSS bar chart, each `<span style="--v:64%">` a bar over a fill track (6px radius, set by `--r`). Height comes from `--h`, colour from `--_c`, on the container or per bar. Hovering a bar dims the others. Modifiers: `--bare` (no track), `--spark` (2px radius and tight gaps, for tiny KPI sparklines). Pair it with `q-axis` for labels.
- **Plot `q-plot`:** a responsive frame for line and area charts.
  - `q-plot__y` holds the y labels (HTML, so they never scale).
  - `q-plot__area` holds an SVG with `viewBox="0 0 100 100" preserveAspectRatio="none"`. Inside it, `class="q-chart"` paths use `.grid` (gridlines), `.line` (2px series), `.dash` (forecast) and `.area` (gradient fill from 22% to 0% opacity). All strokes use `vector-effect: non-scaling-stroke`, so they stay crisp at any size.
  - `q-plot__dot` (an HTML marker) and `q-plot__rule` (a hover line) are positioned with percentages.
  - A `q-axis` holds the x labels.
  - `q-plot--bare` has no y axis.
  - Give the plot `role="img"` and an `aria-label` that states the takeaway.
- **Chart rules:**
  - Gridlines `--q-grid` (6%), horizontal only. No axis lines.
  - Ticks are 11px text-3.
  - 2px lines with round joins; areas are gradient fills.
  - Bars are rounded and sit over a fill track.
  - Point markers appear only on hover or at the latest value (a white dot with a 2px coloured ring).
  - The tooltip is the light data tooltip.
  - Series colours follow the palette order, at most 4–5 per chart.
  - One highlighted bar may take a second palette colour to call it out.
  - Library settings: `references/tailwind.md` §4.

## App and content blocks

- **Settings rows `q-rows` > `q-setting`:** one card per group of settings (`q-card q-card--flush q-rows`). Each row puts a `q-setting__label` (14px/500) over a `q-setting__desc` (13px text-3) on the left and the control on the right (a switch, a select, a button). Rows are separated by hairlines and padded 16×20. `q-setting--field` gives the control a 320px column for text fields. Field rows stack when the card is narrower than 520px, and switch or button rows only below 340px, so a switch stays beside its label; this is a container query, so `q-rows` needs a definite width and shouldn't be inside a `fit-content` parent. Give each group a `q-h3` title and `q-desc` above its card, with 32–40px between groups.
- **Save bar `q-savebar`:** a floating raised pill, sticky 16px from the viewport bottom, holding "Unsaved changes", a ghost "Discard" and a primary small "Save". Render it only while the form is dirty. For settings that apply instantly (switches), skip it and confirm with a toast.
- **Or divider `q-or`:** a centred "or" between two hairlines, separating password login from SSO buttons.
- **Prose `q-prose`:** long-form docs and articles. It caps the measure at 68ch with 16px/1.7 text-2. Headings are ink at 500 with negative tracking (h2 gets 2em of space above it). Links are underlined ink. Inline `code` sits on the fill. List markers are faint and blockquotes have a 2px line. Code blocks inside prose use `q-code`.
- **Callout `q-callout`:** a tinted note with a 16px icon: accent (default, info), `--warning`, `--danger`, `--neutral` (sunken). Keep it to one or two sentences.
- **On-this-page list `q-toc`:** 13px text-3 links on a 1px left rule. The current section (`aria-current="true"`) gets an ink rule segment and ink text, and sub-items are indented with `q-toc__sub`. Make it sticky in the right column of a docs page and update the current item with an IntersectionObserver.

## Page blocks

- **Section head `q-head`:**
  - **Centered** (default): an optional `q-eyebrow`, a `q-h1`, a `q-lead` (max 560px) and an optional `q-row` of actions or a segmented toggle. It has a 40–64px bottom margin.
  - **`--split`:** the heading on the left and the lead on the right, top-aligned and justified to the right edge, for an editorial feel.
  - **`--left`:** left-aligned.
- **Hero `q-hero` > `q-hero__inner`:** the centered stack of an announce pill, a `q-display`, a `q-lead`, two `q-btn--lg` buttons and an optional `q-micro` reassurance line. Follow it with the product shot: a `q-frame` with the ambient shadow, wrapped in `q-fade-b` so its bottom dissolves into the page.
- **Glow `q-glow`:** an absolutely positioned soft radial wash (accent at 16%, or set `--_c`) behind a hero or band. Use one per page, maybe two.
- **Logo strip `q-logos`:** a "Used by teams at" `q-small` line above wrapping wordmarks, shown greyscale at 70% opacity and coloured on hover. Use the customers' real logos (with permission) or text wordmarks, never invented logos presented as real customers.
- **Bento `q-bento`:** a 6-column grid with a 14px gap. Children are frames with `q-span-2`, `q-span-3` or `q-span-4`, stacking to full width below 768px. Good rows are 4+2 or 2+2+2 (or 3+3). Give the wide frame the richest visual.
- **Quote `q-quote`:** a violet-tinted rounded block. The quote is 20–27px ink at 400, the attribution row is an avatar plus name/role, and an optional `q-quote__art` SVG adds a single bold shape (an arc, a circle) in a data colour, anchored bottom-right. This is usually the page's one loud moment.
- **Pricing `q-price`:** a `q-frame` whose stage holds the plan name (with a badge), a `q-price__amount` (`<s>` old price, a 40px `<strong>`, then a unit), a one-line description and the full-width CTA. A `q-features` list of check items follows below the stage, with `.is-off` for unavailable features (struck through, in text-3). The featured plan adds `q-price--featured` (line-2 border + md shadow) and `q-frame--cool`, and is the only plan with a primary CTA; the others use outline or secondary. Put the cards in `q-grid q-grid--fit`, above which a segmented Monthly/Yearly toggle can sit in the section head.
- **Band `q-band`:** the closing CTA. A 28px-radius white surface with the ambient shadow: an eyebrow, a `q-h1`, a lead, and lg primary + secondary buttons. An optional `q-glow` inside it adds colour.
- **Footer `q-footer`:** a hairline top. The brand and a one-line description sit on the left; up to three link columns (13px/500 ink heading, 14px text-3 links) sit on the right. At the bottom, `q-footer__base` holds the copyright and a status dot.
- **Fades:** `q-fade-x`, `q-fade-b` and `q-fade-r` mask decorative product UI so it dissolves into the page instead of being cropped hard.
