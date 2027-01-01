# Tailwind setup and class recipes

Read this when the project uses Tailwind. Use the plain CSS route (`assets/quiet-ui.css` and its `.q-*` classes) for everything else.

## Contents
1. Pick the setup (v4, v3, no build)
2. Class recipes per component
3. shadcn/ui: theme mapping and `cva` variants
4. Charts with Recharts or similar
5. Gotchas

---

## 1. Pick the setup

Look at the project first. In `package.json`, check the `tailwindcss` version. A `tailwind.config.*` file means v3, or a v4 project still on the legacy config. `@import "tailwindcss"` in CSS means v4.

### Tailwind v4

1. Copy `assets/quiet-ui.css` and `assets/tailwind-v4.css` next to the main stylesheet (for example `app/globals.css` or `src/index.css`).
2. In the main stylesheet:
   ```css
   @import "tailwindcss";
   @import "./tailwind-v4.css";
   ```
3. If the project already declares `@custom-variant dark`, delete that line from `tailwind-v4.css`. Make sure its dark selector matches one the tokens listen to (`.dark`, `.q-dark` or `[data-theme="dark"]`). If it doesn't, add the project's selector to the dark-token, warm-dark and composite-token blocks in `quiet-ui.css`.

### Tailwind v3

1. Copy `assets/quiet-ui.css` and `assets/tailwind-v3-plugin.js` into the project.
2. Global CSS, first line: `@import "./quiet-ui.css";` (this needs `postcss-import`; Next.js and Vite with PostCSS usually have it). Otherwise link the file before the Tailwind output.
3. In `tailwind.config.js`: `darkMode: ["class"]`, `plugins: [require("./tailwind-v3-plugin.js")]`.

Utility names are identical in v3 and v4, so the recipes below work in both, with these spelling differences:
- v4 `size-9` is v3 `h-9 w-9`. `size-*` exists from v3.4 onward.
- v3 can't use opacity modifiers like `bg-q-accent/10` on token colors. Use the `q-tint-*` colors instead, which is the right call in v4 too.
- `pointer-coarse:` is v4.1+. Write `[@media(pointer:coarse)]:` for both.

### No build (Play CDN, CodePen, quick prototypes)

The CDN can't load the preset files. Paste `quiet-ui.css` into a `<style>` tag, use the `.q-*` classes for components, and add Tailwind utilities only for layout (flex, grid, gap, spacing).

---

## 2. Class recipes

Each recipe is the complete class string. Using the `.q-*` class from `quiet-ui.css` (`class="q-btn q-btn--primary"`) plus layout utilities gives the same result. Prefer the `.q-*` class for checkboxes, radios, the range slider, the accordion and `<select>`: they need pseudo-elements or theme-aware SVGs that are clumsy as utilities.

Shared focus ring (append to every interactive recipe):
`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q-accent`
Written below as `{focus}`.

Shared motion: `transition-[background-color,border-color,color,box-shadow,transform,scale] duration-150 ease-q motion-reduce:transition-none`
Written below as `{motion}`.

### Type

| Role | Classes |
|---|---|
| Page | `bg-q-bg font-q text-[15px] leading-normal text-q-text antialiased` |
| App canvas | `bg-q-sunken` on the shell; content sits in white cards or a white sheet |
| Display (hero) | `text-[length:clamp(40px,6.2vw,68px)] font-medium leading-[1.04] tracking-[-0.04em] text-balance` |
| H1 (section) | `text-[length:clamp(32px,4.2vw,46px)] font-medium leading-[1.08] tracking-[-0.032em] text-balance` |
| H2 (page title) | `text-[length:clamp(28px,3vw,34px)] font-medium leading-[1.15] tracking-[-0.028em]` |
| H3 (card title) | `text-xl leading-[1.3] font-medium tracking-[-0.017em]` |
| H4 (caption title) | `text-base leading-[1.4] font-medium tracking-[-0.011em]` |
| Lead | `text-[length:clamp(16px,1.5vw,18px)] leading-relaxed text-q-text-3 text-pretty` |
| Description | `text-sm leading-normal text-q-text-3` |
| Meta / micro | `text-xs text-q-text-3` |
| Numbers | add `tabular-nums` |

### Actions and labels

| Component | Classes |
|---|---|
| Button base | `inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium active:scale-[.98] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 {motion} {focus}` |
| Primary | base + `bg-q-primary text-q-on-primary shadow-q-primary hover:bg-q-primary-hover` |
| Secondary | base + `bg-q-fill text-q-text hover:bg-q-fill-2` |
| Outline | base + `border border-q-line-2 bg-q-surface text-q-text shadow-q-xs hover:bg-q-sunken` |
| Ghost | base + `text-q-text-3 hover:bg-q-fill hover:text-q-text` |
| Accent (brand CTA) | base + `bg-q-accent text-q-on-accent hover:bg-q-accent-hover` |
| Danger | base + `bg-q-tint-danger text-q-danger-ink hover:brightness-95` |
| Sizes | sm `h-[30px] px-[11px] text-[13px]` · md `h-9 px-3.5 text-sm` · lg `h-11 px-5 text-[15px]` · icon `size-9 px-0` |
| Badge | `inline-flex h-[22px] items-center gap-1 rounded-full bg-q-fill px-2 text-xs font-medium tabular-nums text-q-text-3` |
| Badge, tinted | swap the fill and ink: `bg-q-tint-success text-q-success-ink` (also `-accent`, `-warning`, `-danger`) |
| Badge, outline | `bg-q-surface q-hairline` instead of `bg-q-fill` |
| Delta | `inline-flex h-[22px] items-center rounded-q-xs bg-q-tint-success px-[7px] text-xs font-medium tabular-nums text-q-success-ink` |
| Eyebrow | `inline-flex h-[26px] items-center gap-1.5 rounded-full bg-q-fill px-2.5 text-xs font-medium text-q-text-3` |
| Kbd | `inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-q-surface px-[5px] text-[11px] font-medium text-q-text-3 q-hairline` |
| Chip (toggle) | `inline-flex h-[30px] items-center gap-1.5 rounded-full border border-q-line bg-q-surface px-3 text-[13px] text-q-text-2 hover:border-q-line-2 aria-pressed:border-q-primary aria-pressed:bg-q-primary aria-pressed:text-q-on-primary {motion} {focus}` |
| Text link | `font-medium text-q-text underline decoration-q-line-2 underline-offset-[3px] hover:decoration-current` |

### Form controls

| Component | Classes |
|---|---|
| Label | `mb-1.5 block text-[13px] font-medium text-q-text` |
| Help / error | `mt-1.5 text-[13px] text-q-text-3` · error `text-q-danger-ink` |
| Text field | `h-9 w-full rounded-q-sm border border-q-line-2 bg-q-surface px-3 text-sm text-q-text shadow-q-xs outline-none placeholder:text-q-text-3 focus:border-q-accent focus:q-ring aria-[invalid=true]:border-q-danger disabled:bg-q-sunken disabled:text-q-text-4 disabled:shadow-none [@media(pointer:coarse)]:text-base {motion}` |
| Textarea | text field + `h-auto min-h-24 rounded-q-md py-2.5 leading-relaxed` |
| Search pill | `h-9 w-full rounded-full border border-transparent bg-q-fill pl-[34px] pr-3 text-sm text-q-text outline-none placeholder:text-q-text-3 hover:bg-q-fill-2 focus:border-q-accent focus:bg-q-surface focus:q-ring {motion}` (icon `absolute left-[11px] size-4 text-q-text-3`) |
| Switch | `relative h-5 w-[34px] shrink-0 rounded-full bg-q-fill-2 q-hairline aria-checked:bg-q-accent aria-checked:shadow-none after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-[0_1px_2px_rgba(0,0,0,.2)] after:transition-transform after:duration-200 aria-checked:after:translate-x-3.5 transition-colors {focus}` on `<button role="switch" aria-checked>` |
| Segmented well | `inline-flex w-fit gap-0.5 rounded-full bg-q-fill p-[3px]` |
| Segment | `inline-flex h-[30px] items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-q-text-3 hover:text-q-text aria-selected:bg-q-surface aria-selected:text-q-text aria-selected:shadow-[var(--q-sh-xs),0_0_0_1px_var(--q-line)] {motion} {focus}` |
| Underline tab | `relative h-10 text-sm font-medium text-q-text-3 hover:text-q-text aria-selected:text-q-text after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-q-text after:scale-x-0 after:transition-transform aria-selected:after:scale-x-100 {focus}` inside `flex gap-5 border-b border-q-line` |

### Containers

| Component | Classes |
|---|---|
| Card | `rounded-q-lg border border-q-line bg-q-surface p-5` |
| Interactive card | card + `transition-[border-color,box-shadow] duration-200 hover:border-q-line-2 hover:shadow-q-sm` |
| Frame (outer) | `flex flex-col rounded-q-xl border border-q-line bg-q-surface p-1.5` |
| Frame stage | `relative grid min-h-[200px] place-items-center overflow-hidden rounded-q-inset border border-q-line bg-q-sunken p-5` |
| Frame caption | `flex flex-col gap-1 px-3.5 pb-3 pt-3.5` with title `text-base font-medium` and desc `text-sm text-q-text-3` |
| Panel (grey well) | `rounded-q-md bg-q-sunken p-4` |
| Stat tile | `flex flex-col gap-1 rounded-q-sm bg-q-surface px-3 py-2.5`; label `flex items-center gap-1.5 text-xs text-q-text-3`; value `text-[15px] font-medium tabular-nums text-q-text` |
| Metric | value `text-[length:clamp(26px,3vw,32px)] font-medium leading-none tracking-[-0.03em] tabular-nums` + delta beside it |
| Swatch | `inline-block size-2 shrink-0 rounded-[2px] bg-q-c1` |
| Progress | track `h-1.5 overflow-hidden rounded-full bg-q-fill`; fill `h-full rounded-full bg-q-primary` (or `bg-q-c1`…) with inline `width` |
| List row | `flex min-h-12 items-center gap-3 border-t border-q-line py-2.5 first:border-t-0` |
| Table head cell | `h-9 border-b border-q-line px-3 text-left text-xs font-medium text-q-text-3` |
| Table cell | `h-11 border-b border-q-line px-3 text-[13px] tabular-nums text-q-text-2` (numbers `text-right`) |
| Sort header | use `.q-sort` on a `<button>` in the `<th>`; its arrow follows `aria-sort` |
| Search match | `rounded-[3px] bg-[color-mix(in_srgb,var(--q-warning)_34%,transparent)] py-px text-q-text` on `<mark>` |
| Identity hue | `data-hue="1"`…`"6"` on `.q-avatar` or `.q-badge` |

Tables need sorting, search and filters, not only these classes: see `usability.md` §2, and §9 for a TanStack Table recipe.

### Navigation and overlays

| Component | Classes |
|---|---|
| Top bar | `sticky top-0 z-20 border-b border-transparent bg-[color-mix(in_srgb,var(--q-bg)_82%,transparent)] backdrop-blur-md backdrop-saturate-150` (add `border-q-line` once scrolled) |
| Nav link | `inline-flex h-8 items-center rounded-full px-2.5 text-sm text-q-text-3 hover:text-q-text aria-[current=page]:font-medium aria-[current=page]:text-q-text {focus}` |
| Sidebar item | `flex h-8 items-center gap-2.5 rounded-q-sm px-2.5 text-sm text-q-text-3 hover:bg-q-fill hover:text-q-text aria-[current=page]:bg-q-fill aria-[current=page]:font-medium aria-[current=page]:text-q-text [&_svg]:size-4 {focus}` (on a `bg-q-sunken` shell: `aria-[current=page]:bg-q-surface aria-[current=page]:shadow-q-xs`) |
| Menu | `min-w-[200px] rounded-q-md border border-q-line bg-q-raised p-1 shadow-q-md` |
| Menu item | `flex h-8 w-full items-center gap-2 rounded-[8px] px-2 text-left text-sm text-q-text outline-none hover:bg-q-fill focus-visible:bg-q-fill [&_svg]:size-4 [&_svg]:text-q-text-3` |
| Popover | `rounded-q-md border border-q-line bg-q-raised p-3.5 shadow-q-md` |
| Tooltip | `rounded-q-xs bg-q-primary px-2 py-[5px] text-xs font-medium text-q-on-primary shadow-q-sm` |
| Dialog | `w-[min(460px,calc(100vw-32px))] rounded-q-lg border border-q-line bg-q-raised p-0 text-q-text shadow-q-lg backdrop:bg-black/30` |
| Toast | `inline-flex min-h-11 items-center gap-2.5 rounded-q-md border border-q-line bg-q-raised py-2 pl-3.5 pr-2 text-sm shadow-q-md` |

---

## 3. shadcn/ui

### Theme mapping

shadcn components read their own variables. Point them at the Quiet tokens in `globals.css` and most components (Card, Popover, Dialog, Input, Table, Sidebar) restyle themselves:

```css
:root, .dark, [data-tone] {
  --background: var(--q-bg);
  --foreground: var(--q-text);
  --card: var(--q-surface);
  --card-foreground: var(--q-text);
  --popover: var(--q-raised);
  --popover-foreground: var(--q-text);
  --primary: var(--q-primary);
  --primary-foreground: var(--q-on-primary);
  --secondary: var(--q-fill);
  --secondary-foreground: var(--q-text);
  --muted: var(--q-fill);
  --muted-foreground: var(--q-text-3);
  --accent: var(--q-fill);              /* shadcn's "accent" is the hover fill, not a brand colour */
  --accent-foreground: var(--q-text);
  --destructive: var(--q-danger);
  --border: var(--q-line);
  --input: var(--q-line-2);
  --ring: var(--q-accent);
  --radius: 0.75rem;
  --chart-1: var(--q-c1); --chart-2: var(--q-c2); --chart-3: var(--q-c3); --chart-4: var(--q-c4); --chart-5: var(--q-c5);
  --sidebar: var(--q-sunken);
  --sidebar-foreground: var(--q-text-3);
  --sidebar-accent: var(--q-surface);
  --sidebar-accent-foreground: var(--q-text);
  --sidebar-border: var(--q-line);
}
```

Delete or merge shadcn's own `:root`/`.dark` colour blocks so these win. The selector list matches the token scopes on purpose (see "composite tokens" in `quiet-ui.css`).

### Button variants

Edit `components/ui/button.tsx` instead of writing new buttons. Keep shadcn's API and swap the classes:

```tsx
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-sm font-medium " +
  "transition-[background-color,border-color,color,box-shadow,transform,scale] duration-150 ease-q motion-reduce:transition-none " +
  "active:scale-[.98] disabled:pointer-events-none disabled:opacity-45 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q-accent " +
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-q-primary text-q-on-primary shadow-q-primary hover:bg-q-primary-hover",
        secondary: "bg-q-fill text-q-text hover:bg-q-fill-2",
        outline: "border border-q-line-2 bg-q-surface text-q-text shadow-q-xs hover:bg-q-sunken",
        ghost: "text-q-text-3 hover:bg-q-fill hover:text-q-text",
        accent: "bg-q-accent text-q-on-accent hover:bg-q-accent-hover",
        destructive: "bg-q-tint-danger text-q-danger-ink hover:brightness-95",
        link: "text-q-text underline decoration-q-line-2 underline-offset-[3px] hover:decoration-current",
      },
      size: {
        default: "h-9 px-3.5",
        sm: "h-[30px] px-[11px] text-[13px]",
        lg: "h-11 px-5 text-[15px]",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);
```

Then restyle these components, keeping their structure:
- **Badge:** the badge recipe, with tinted variants.
- **Card:** `rounded-q-lg border-q-line shadow-none`. shadcn cards ship with a shadow; remove it.
- **Tabs:** `TabsList` takes the segmented well and `TabsTrigger` the segment, with `data-[state=active]:` in place of `aria-selected:`.
- **Switch:** `data-[state=checked]:bg-q-accent` and a white thumb.
- **Input:** the text field recipe.
- **DropdownMenu:** content gets the menu recipe, items the menu item recipe.
- **Table:** the table cell recipes, driven by TanStack Table (`usability.md` §9).

---

## 4. Charts with Recharts or similar

Libraries take colors and sizes as props, so pass the tokens through `var()`:

```tsx
<CartesianGrid vertical={false} stroke="var(--q-grid)" />
<XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8}
       tick={{ fill: "var(--q-text-3)", fontSize: 11 }} />
<YAxis width={36} tickLine={false} axisLine={false}
       tick={{ fill: "var(--q-text-3)", fontSize: 11 }} />
<Area dataKey="eu" type="monotone" stroke="var(--q-c1)" strokeWidth={2}
      fill="url(#fill-eu)" activeDot={{ r: 4, strokeWidth: 2, fill: "var(--q-surface)" }} dot={false} />
<Bar dataKey="value" fill="var(--q-c4)" radius={[6, 6, 6, 6]} background={{ fill: "var(--q-fill)", radius: 6 }} />
<Tooltip cursor={{ stroke: "var(--q-line-2)" }} content={<YourTooltip />} />  {/* styled with the data tooltip recipe */}
```

Gradient fill: `<linearGradient id="fill-eu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--q-c1)" stopOpacity={0.22}/><stop offset="1" stopColor="var(--q-c1)" stopOpacity={0}/></linearGradient>`.

---

## 5. Gotchas

- **Don't add `dark:` variants for colours, lines or shadows.** The tokens flip under `.dark` and `[data-tone="warm"]` by themselves. A `dark:` override breaks the single source of truth.
- **Never put two classes that set the same property on the same state** (for example `shadow-q-xs` with `q-hairline`, which both set `box-shadow`). Tailwind doesn't order utilities by their position in the class string. State variants (`hover:`, `focus:`, `aria-*:`) are emitted later and do override base utilities, which is what the recipes rely on.
- **Ambiguous arbitrary values need a type hint.** Use `text-[length:clamp(…)]` for sizes, or Tailwind may treat the value as a colour.
- **Arbitrary shadows with commas** are fine (`shadow-[var(--q-sh-xs),0_0_0_1px_var(--q-line)]`). Spaces must be underscores.
- **v4 `scale` vs v3 `transform`.** v4's `active:scale-[.98]` uses the `scale` property, so it's in the transition list next to `transform`.
- **ARIA variants in v3.** v3 only has `aria-checked`, `aria-disabled`, `aria-expanded`, `aria-hidden`, `aria-pressed`, `aria-readonly`, `aria-required` and `aria-selected` built in. For anything else write the attribute form, `aria-[invalid=true]:` or `aria-[current=page]:`, which works in both versions.
- **Translucent backgrounds** (`bg-q-bg/80`) only work in v4. The top-bar recipe uses `color-mix()` so it works in both.
