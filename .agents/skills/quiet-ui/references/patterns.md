# Composition patterns

How components combine into sections and whole pages. Read this whenever you build more than one component, or any full page. For a product page read `usability.md` first: it decides what the page must do, and this file arranges it. The components are in `components.md`. `assets/examples/landing.html` and `assets/examples/dashboard.html` are two complete pages built only from them.

## Contents
1. The grammar: rules that hold on every page
2. Landing page
3. Dashboard
4. Settings
5. List and detail
6. Docs and articles
7. Auth and onboarding
8. Pricing page
9. Gallery or directory page
10. Responsive rules
11. Page review

---

## 1. The grammar

### The user's questions decide the layout
Write down the two or three questions people bring to the page. The first one gets the top left and the strongest contrast. Anything that answers none of them moves down, moves to a detail page, or goes.

### Pick a canvas model
- **Marketing canvas:** white page (or warm paper with `data-tone="warm"`). Cards are white with hairlines; the grey lives *inside* them (frame stages, panels). Sections are separated by space, not backgrounds.
- **App canvas:** a grey page (`.q-root.q-app`). The sidebar sits directly on the grey. Work happens on white: either one white **sheet** (a big `q-card`-like surface with a 16px radius and 8px margins), or separate white cards on the grey. Inside a white card the grey returns (panels), and inside the grey, white again (stat tiles).

Tone alternates one step at every nesting level. Write the nesting down before building a screen: `canvas → card → panel → tile`. If two adjacent levels have the same tone, one of them needs a hairline, or one level should go.

### Spacing rhythm

| Gap | Marketing | App |
|---|---|---|
| Between sections | 80–144px (`q-section`) | – |
| Section head → content | 40–64px (`q-head` margin) | – |
| Page header → first block | – | 28–32px |
| Between cards in a grid or row | 12–16px | 12px |
| Card padding | 20px; frames 6px + 14px captions | 16–20px; chart cards 8px + panel 16px |
| Inside a group (label → control, title → desc) | 4–8px | 4–8px |
| Between groups in a card | 16–24px | 16–18px |

The rule behind the table: **space inside a group is always clearly smaller than space between groups.** If a gap is ambiguous, the layout reads as noise.

### Regions and actions
A region is a card, a section, a dialog, or a page header. Each region has **at most one primary** button. Everything else is secondary (marketing), outline (app toolbars) or ghost (low stakes). Destructive actions are never primary; they use the danger tint and live in menus or at the end of a settings page.

### Colour budget per screen
Count the coloured things on one screen. They should all be one of:
1. **Data:** chart series, swatches, share bars.
2. **Attention and state:** tinted badges, attention rows, deltas, dots, a switch that's on.
3. **Identity:** logos, avatars, badges with a `data-hue`.
4. **The loud moment:** one per screen, at most two per page. Examples: the hero glow, a tinted quote with one bold shape, a coloured pricing stage, a gradient band.

If something coloured is none of these (a tinted card background "for variety", a coloured heading, a coloured icon in every feature title), make it neutral.

Then check the other way round: anything urgent, overdue, failing or new that is still grey needs a colour. The budget limits decoration, never meaning.

**Keep series colours consistent:** if EU is blue in the chart, it's blue in the legend, the stat tile, the table swatch and the share bar.

### Visual rhythm of a long page
Alternate heavy and light sections so the eye rests:
- **Heavy:** product shot, bento, pricing.
- **Light:** logos, a split head with text, stats, FAQ.

Vary the section heads: centered for pricing and FAQ, split for feature sections, none at all for logos and stats. Never put two loud moments next to each other.

### Density
Marketing uses 15–18px text, lg buttons in heroes and bands, and generous section gaps. Apps use 13–14px text, default and small buttons, 12px gaps, and tables at 44px rows. Both use the same tokens; only the scale and spacing change.

---

## 2. Landing page

```
banner (optional) ─────────────────────────────────────────────
nav: brand · links ··········· theme · Log in · [Start free]
hero (centered):  announce pill
                  DISPLAY HEADLINE (2 lines, balanced)
                  lead (≤ 540px)
                  [Primary lg] [Secondary lg]
                  micro reassurance line
                  ┌ product shot in a frame, ambient shadow, faded bottom ┐
logo strip: "Used by teams at" + 5–7 greyscale wordmarks
features: split head (h1 left, lead right)
          bento: [frame span-4][frame span-2] / [span-2][span-2][span-2]
proof: tinted quote with one bold shape  +  stats row (3–4 big numbers)
more features (optional): split rows — text block | frame, alternating sides
pricing: centered head + Monthly/Yearly seg → 3 price frames (featured middle)
FAQ: centered h1 → accordion column ≤ 720px
CTA band: eyebrow · h1 · lead · [Primary lg][Secondary lg]  (optional glow)
footer: brand + line | 3 link columns  /  © · status
```

Rules:
- **Hero:**
  - The headline states the outcome in one sentence of 6–10 words, broken across two balanced lines.
  - The lead says how, in 1–2 sentences.
  - Exactly two buttons: primary (the action) and secondary (the alternative: demo, docs).
  - The product shot is real-looking UI built from the components (sidebar, crumbs, metric panels, skeleton text lines), not an illustration. Keep it rendering-only (`aria-hidden`), with `tabindex="-1"` on any controls inside it.
- **Bento:**
  - Each frame shows one idea with a small, real visual in its stage.
  - Captions are a short title plus one line.
  - The wide frame gets the richest visual.
  - Use 5–6 frames at most; more belongs in a gallery page.
- **Split feature row** (`q-grid` with `--min: 360px`, 48px gap):
  - One side is an eyebrow, `q-h2`, `q-lead`, a 3-item check list and a `q-link` with a nudging arrow.
  - The other side is a frame with a large stage.
  - Alternate sides down the page.
- **Stats row:** large numbers (40–44px/500, −0.04em, tabular) with a `q-desc` line under each. No cards, no icons.
- **Testimonials:** one great quote in the tinted `q-quote` beats a carousel of six. If you need several, use a grid of plain `q-card`s with the quote text at 15px text-2 and an author row.
- **Banner and announce pill:** at most one of each.

---

## 3. Dashboard

```
┌ grey canvas (.q-app) ────────────────────────────────────────────┐
│ sidebar          │ ┌ white sheet (or white cards on grey) ──────┐ │
│ brand            │ │ crumbs                                     │ │
│ [search ⌘K]      │ │ H2 page title               [7d|30d|90d]   │ │
│ ▣ Overview  ←tile│ │ desc · updated 2 min ago    [Export][+ New]│ │
│ ▢ Inbox     12   │ │                                            │ │
│ ▢ Pipelines  8   │ │ [KPI][KPI][KPI][KPI]   ← auto-fit ≥ 200px  │ │
│ Projects         │ │ [chart card 2fr      ][usage card 1fr]     │ │
│ ■ Billing    3   │ │ [table card — full width              ]    │ │
│ …                │ │ [activity list      ][empty state     ]    │ │
│ Settings         │ └────────────────────────────────────────────┘ │
│ (AR) Ana Ruiz    │                                                │
└──────────────────────────────────────────────────────────────────┘
```

Rules:
- **Page header:** crumbs, then a `q-h2` title, then a `q-desc` with scope and freshness. Controls go on the right: a period `q-seg`, an outline secondary action and one primary.
- **KPI cards:**
  - Each has an icon + label, a `q-metric` with a delta, and one small piece of data: a spark bar, a progress bar, or a pair of tinted badges.
  - All KPIs in a row share the same structure and height.
  - The delta's colour follows meaning: a longer duration is `--down`.
- **Chart card:** `q-card` with 8px padding. The header (with 12px inner padding) holds the title, metric and delta on the left and the legend or a `q-seg--sm` on the right. Below it, a `q-panel` holds the `q-plot` or `q-bars`, with stat tiles under the plot that double as the legend.
- **Usage or limits card:** label-and-value rows over `q-progress` bars (warning colour near the limit, plus a `q-micro` warning in warning ink), a `q-meter` for composition, and one secondary block button.
- **Order:** what needs action comes before what is merely interesting. If something is failing, it shows without scrolling: in a KPI with a coloured count, at least.
- **Card titles** are `q-h3` (20px), clearly larger than the 13–14px content.
- **Table card:** `q-card--flush`. A title row holds the title and a count badge; a `q-toolbar` under it holds the search field, filter chips and a person select. It opens with failing rows first, and every header sorts (`usability.md` §2).
- **Activity and empty:** a list with tinted icon tiles per event type and inline "Retry" outline buttons. Empty regions get a `q-empty` with a primary small action.
- **Spacing:** cards are 12px apart, with 28–32px under the page header.
- **The loud moment** in a dashboard is usually the main chart itself. Don't add glows.
- **Loading:** skeletons in the exact shape of each card (metric line, bars, rows), never a page-level spinner.

---

## 4. Settings

```
H2 Settings
tabs: General · Members · Billing · Notifications        (q-tabs)

Group title (q-h3)            ← 32–40px between groups
Group description (q-desc)
┌ card.q-card--flush.q-rows ───────────────────────────────┐
│ Label                               [control]            │
│ description                                              │
├──────────────────────────────────────────────────────────┤
│ Label                               [ text field      ]  │  q-setting--field
└──────────────────────────────────────────────────────────┘

Danger zone (q-h3) → card with one row: "Delete workspace" + q-btn--danger
                    [ Unsaved changes   Discard  (Save) ]   ← q-savebar, only when dirty
```

Rules:
- Use one card per group, never one card per setting. The content column is about 720px max, left-aligned with the page title.
- **Switches** apply immediately and are confirmed with a toast. **Fields** need the save bar.
- The danger zone comes last. Its button is the danger tint and opens a confirm dialog that names the thing being deleted, sometimes with a type-to-confirm field.
- On app canvases, settings sit inside the white sheet. A settings sidebar (a second `q-sidebar`) can replace the tabs when there are more than 6 sections.

---

## 5. List and detail

- **List page:**
  - The header has a title, a count badge, and the primary "New" on the right.
  - Under it, a `q-toolbar`: a search field that filters as you type, one-click filters for status and person, and Clear. Put rarer filters behind a `q-btn--outline` that opens a popover, with the number applied on the button.
  - The body is a table card with sortable headers, or a list card with a sort select. It opens on what needs action, or newest first.
  - All of it follows `usability.md` §2. This is the page people use most, so get it right first.
  - Pagination (sort and search cover every page, not the visible one) goes at the bottom right: `q-small` "1–20 of 248", then two outline icon buttons.
- **Detail:**
  - **Opens as a drawer:** a right-side raised panel, 420–520px wide, `--q-sh-lg`, with a 16px radius on its left corners and an 8px inset from the viewport. Or it opens as a full page with crumbs.
  - **Drawer header:** the title, a status badge and a ghost close button.
  - **Body:** `q-tabs`, then sections of label/value pairs (two columns: 13px text-3 label, 14px ink value).
  - **Footer:** actions.
- **Selection:** checkboxes in the first column. When rows are selected, a floating `q-savebar`-style pill shows "3 selected · Archive · Delete".

---

## 6. Docs and articles

```
nav (q-nav--line)
┌ sidebar (sticky) ┬ content ─────────────────────────┬ on this page (sticky) ┐
│ group label      │ crumbs                           │ q-toc                 │
│ q-side-item …    │ article.q-prose (≤ 68ch)         │                       │
│                  │   h1, lead, h2…, q-code, callout │                       │
│                  │ prev / next frames               │                       │
└──────────────────┴──────────────────────────────────┴───────────────────────┘
```

Rules:
- **Columns:** `grid-template-columns: 240px minmax(0, 1fr) 200px` with a 48px gap. The TOC column hides below 1100px and the sidebar below 860px (it moves into a menu).
- **Prose:** 16px/1.7 text-2 with ink headings. Code blocks use `q-code` with a `q-command` for single commands. Use callouts for notes and warnings, one per section at most.
- **Prev / next** at the end are two `a.q-frame`s without stages: just a body with a `q-micro` "Previous" and a `q-h4` title, side by side.
- **Articles** use the same `q-prose` centred in a 68ch column, with a header above (eyebrow date, `q-h1` title, lead, author row with avatar) and an optional cover in a frame stage.

---

## 7. Auth and onboarding

- **Auth:** a grey (`q-app`) or warm page with one white card (max 380px wide, 24–28px padding) centred vertically. Inside, in order:
  1. Brand.
  2. A `q-h2` title ("Welcome back") with a `q-desc` under it.
  3. Fields.
  4. A primary block button.
  5. A `q-or` divider.
  6. Outline block buttons for SSO or social login.
  7. A `q-micro` line with the alternate link ("No account? Sign up").

  Nothing else on the page except an optional small footer.
- **Onboarding:** the same card, wider (480–560px), with a stepper on top (numbered badges joined by a hairline) and one question per step. Make choices large selectable cards: a `q-card--interactive` with an icon tile, title and desc; the selected card gets a `--q-text` 1px border and a check icon. Put Back (ghost) and Continue (primary) at the bottom.

---

## 8. Pricing page

- **Header:** a centred head with a `q-seg` Monthly/Yearly toggle, with the saving shown in the yearly segment ("Yearly · save 20%").
- **Plans:**
  - Three price frames in `q-grid q-grid--fit`. The featured plan is in the middle, with `q-price--featured q-frame--cool`, a "Most popular" solid badge and the only primary button.
  - Feature lists are short (3–6 items), each beginning "Everything in X" after the first plan.
- **Comparison table** below the plans: a `q-table` in a flush card, with group header rows in `q-small` ink, check icons in success colour, and dashes in text-3 for "not included".
- **Then:** FAQ, then the CTA band.

---

## 9. Gallery or directory page

For a component library, templates, integrations or an icon set:
- **Left rail:** a `q-sidebar` of categories with `q-side-item__count` counts, sticky.
- **Right:** a `q-grid` (`--min: 280px`) of `a.q-frame` cards. Each has a stage showing the item at a real size, a caption with title + badge ("New") + a one-line `q-clamp-1` description, and corner controls (a "Pro" badge, a ghost bookmark button).
- **Above the grid:** a search field that filters as you type and marks matches, and a `q-seg` for sort or view.
- **Hover:** the frame border darkens with the sm shadow, and the arrow or copy button in the caption fades in.

---

## 10. Responsive rules

- **Design at 390px and 1440px**; check 768px and 1024px.
- **Grids:** `q-grid` and `q-bento` collapse by themselves. Two-column app rows (`2fr 1fr`) become one column below about 1080px.
- **Nav links** hide below 768px. Put them in a menu behind a ghost icon button. Keep the primary CTA visible.
- **Sidebars** hide below about 860px. Show a top bar with the brand, search and a menu button that opens the sidebar as a left drawer.
- **Tables** scroll inside their card (`q-table-wrap`); the page never scrolls sideways. On phones, consider list rows instead for primary data.
- **Segmented controls** scroll inside themselves when they don't fit. Settings rows stack via the container query.
- **Page header actions** wrap under the title. The primary action stays the last one, so it's easiest to reach.
- **Touch:** the tokens raise control heights to 44px on coarse pointers. Don't hard-code smaller heights on interactive elements.

---

## 11. Page review

Before handing over a page, check:
- [ ] It passes the hands-on test in `usability.md` §7
- [ ] What needs attention is coloured and near the top
- [ ] Page, card and caption titles are each clearly larger than the content under them
- [ ] The canvas model is clear, and every nesting level alternates tone (write it down: canvas → card → panel → tile)
- [ ] The colour budget holds: every coloured thing is data, state, identity, or the one loud moment
- [ ] Each region has at most one primary action
- [ ] Spacing is tight inside groups and loose between them; sections are 80–144px apart on marketing pages
- [ ] Section heads vary (centered, split, none), and heavy and light sections alternate
- [ ] Series colours are consistent across chart, legend, tiles, table and bars
- [ ] Every region has a loading and an empty state
- [ ] It works in light, dark and (if used) warm tone, and at 390px wide
