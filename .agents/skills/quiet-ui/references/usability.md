# Usability: the user first

A calm page that makes someone hunt, wait or guess has failed, however good it looks. Read this before building any product page (an app, dashboard, admin panel or internal tool). It says how pages must behave; `components.md` and `patterns.md` say how they look.

## Contents
1. Start from the person
2. Lists and tables
3. Colour that points
4. Headings
5. Finding the way
6. Forms and feedback
7. Try it before you hand it over
8. Working table: plain HTML
9. Working table: React with TanStack Table

---

## 1. Start from the person

Before any markup, answer these from the request, the code and the data. Ask only if a wrong guess would change the page.

1. **Who opens this page, and in what state?** An on-call engineer at 3 am needs something different from a manager on Monday.
2. **What are the two or three questions they arrive with?** For an incident list: what's on fire, what has been open longest, what is Priya handling?
3. **What do they do next?** Open one, assign it, close it.

Then check the design against the answers:
- Each question is answered on arrival or within one action, without scrolling past something less important.
- The next step is visible where the answer is.
- Every field someone would name out loud ("Priya's incidents", "the oldest one") can be searched, filtered or sorted.

**No dead controls.** If a chip, header, search field or period switch is on the page, it works. If you can't wire it up, leave it out and say so.

---

## 2. Lists and tables

People come to a list to find something. These are requirements, not extras. They apply to any list that can grow past about 8 rows, even if today's sample data has 4.

| Need | Requirement |
|---|---|
| **Order** | It opens in the order that serves the main question: what needs action first, otherwise newest first. Never database order. |
| **Sort** | Every column with a meaningful order sorts from its header, both ways, and shows the active direction (`q-sort` + `aria-sort`). Dates and numbers go biggest or newest first on the first click. Status and severity sort by urgency, not alphabetically. Sort on the raw value, never the formatted text. Blanks go last. |
| **Search** | Results update on every keystroke. No search button, no Enter. It covers every field people would name, including **people** (owner, assignee, commander), IDs and status. It ignores case. The placeholder says what it covers: "Search incident, commander or status". |
| **Matches** | The matching text is marked in each result (`q-mark`), so it's clear why a row is there. |
| **Filter** | Status, person and type get one-click filters: chips for 2–5 values, a select for more. Filters, search and sort combine, and changing one never resets another. |
| **State** | The count reads "3 of 48" when narrowed, and one Clear resets search and filters. |
| **No matches** | Say nothing matched and offer to clear. This is not the empty state: "No incidents yet" and "No incidents match" need different words and actions. |
| **Return** | Keep search, filters and sort in the URL, so Back, refresh and a shared link all come back to the same view. |
| **Open** | The row's name is a real link to its detail. If the whole row is clickable, it also works from the keyboard. |
| **Time** | Show relative time ("2 h ago") with the exact time on hover, in a `<time>`. |

**Large or paged data.** Sort, search and filter must cover the whole set, not the loaded page. If the server pages the data, send all three to the server, wait about 200 ms after the last keystroke, drop stale responses, and keep the old rows visible (dimmed) until the new ones arrive. Up to about 1,000 rows, load everything and do it in the browser, where it's instant. Render long lists with virtualisation.

**Which tool.** Use the table library the project already has. With none, use TanStack Table in React, Vue, Svelte or Solid (§9), and `assets/quiet-table.js` on plain HTML pages (§8). Don't hand-write sorting for each table.

---

## 3. Colour that points

The frame is quiet so that colour can point. Holding colour back is only half of the rule. **If something needs attention, or needs telling apart, it must have colour.** A grey "Critical" is a bug, just like a purple nav bar.

### Attention: how urgent is it?

| Meaning | Colour | Examples |
|---|---|---|
| Act now | danger | critical, failing, overdue, blocked, over the limit |
| Act soon, or waiting on someone | warning | major, due today, near a limit, awaiting review |
| New or in progress | accent | unread, assigned to you, investigating |
| Fine | success | resolved, healthy, paid |
| No longer matters | neutral grey | closed, archived, draft |

- Colour the **value itself** first: a tinted badge for a status, danger ink for "Overdue 3 days".
- The few rows that need someone now also get `data-attention="danger"` on the `<tr>`. If most rows would qualify, tint none and let the badges and the order do the work.
- Counts of urgent things carry the colour everywhere they appear: the KPI, the sidebar count, the tab.
- Always pair colour with a word or icon. Some people can't see the difference between red and green.

### Identity: which one is it?

- **People** get a coloured avatar, and **teams, types and services** a coloured badge or swatch. Set `data-hue="1"` to `"6"`.
- Work the hue out from a stable ID (`hueOf` in §9), so Priya has the same colour on every page.
- For badges use hues 1, 2, 3 and 5. Lime (4) and amber (6) can pass for success and warning; keep them for avatars and swatches.

### Test
Squint at the page, or blur a screenshot. The spots of colour that remain should be what the user came for. If nothing stands out, colour is missing. If everything does, there's too much.

---

## 4. Headings

A heading must be larger than the content it introduces, at a glance. Weight stays at 500, so **size has to do this work**.

| Heading | Class | Size | Sits above |
|---|---|---|---|
| Page title | `q-h2` | 28–34px | the whole page |
| Card, section or table title | `q-h3` | 20px | 13–15px content |
| Caption, empty state, small card | `q-h4` | 16px | 13–14px content |

- One page title per page, and it's the largest text except a headline metric.
- Never set a heading at the size of the text under it. If two levels look alike, move one up a class.
- Row titles, field labels and names are content, not headings. Use `q-list__title`, `q-cell-strong` and `q-label`.

---

## 5. Finding the way

- The current place is always marked: the sidebar item, the crumbs and the page title agree, using the same word.
- Name things as users do ("Incidents"), not as the code does ("Event entities").
- The most frequent tasks take the fewest clicks. Nothing common hides behind a "⋯" menu.
- Going into a detail and back returns to the same scroll position, search and filters.
- Detail pages link to what people look for next: the owner, the related incident, the previous and next item.

---

## 6. Forms and feedback

- Fill in what you already know: today's date, the current user, the last choice. Ask for nothing you can work out.
- Put the cursor in the first field of a dialog or a single-purpose form. Enter submits.
- Validate a field when the user leaves it, not while they type. Say how to fix it: "Enter an address like name@example.com".
- Never lose what someone typed: not on an error, not on Back, not on a closed dialog.
- Every action answers within 100 ms, even if only with a pressed or loading state. Keep the button's width while it loads.
- Confirm results where the user is looking, and update the screen without a refresh.
- Prefer Undo to "Are you sure?". Keep confirm dialogs for what can't be undone, and name the thing in them.
- When something fails, say what happened, what's safe, and what to do next, with a Retry.

---

## 7. Try it before you hand it over

Don't inspect the page; use it. Run it and do these with the real or sample data:

1. Answer each question from §1. Count the actions. More than one or two means the page needs work.
2. Sort by the date column both ways. The oldest and the newest must each reach the top.
3. Type part of a person's name. Rows narrow on each letter and the match is marked.
4. Combine a search, a filter and a sort, then clear them.
5. Search for nonsense. The page explains itself and offers a way out.
6. Open an item and go back. Your view is still there.
7. Click every control on the page. Each does something.
8. Do the main task with the keyboard only, then at 390px wide.
9. Squint: what stands out is what matters, and the headings show the structure.

If you can't run the page, say which of these you haven't checked.

---

## 8. Working table: plain HTML

Copy `assets/quiet-table.js` beside `quiet-ui.css` and load it at the end of the page. It sorts, searches as you type, marks matches, filters, counts, and shows the no-matches state, from markup alone. The attributes are listed at the top of the file, and the Pipelines table in `assets/examples/dashboard.html` uses all of them. It works on the rows in the page and doesn't save the view in the URL, so use a framework or the server for paged data.

---

## 9. Working table: React with TanStack Table

Written for `@tanstack/react-table` v9 and checked against 9.3. Look at the installed version first: v8 uses `useReactTable`, `getSortedRowModel()` and `flexRender` instead. The rules are the same.

To adapt it, change the type, the columns and `searchable`. To keep the view in the URL, control `sorting`, `globalFilter` and `columnFilters` through `state` and their `on…Change` callbacks, and store them with the project's router. For server-side data, set `manualSorting` and `manualFiltering`, and send the same state with the request.

```tsx
import {
  columnFilteringFeature, createColumnHelper, createFilteredRowModel, createSortedRowModel,
  filterFn_equalsString, filterFn_includesString, globalFilteringFeature, rowSortingFeature,
  sortFn_alphanumeric, tableFeatures, useTable,
} from "@tanstack/react-table";

export type Incident = {
  id: string; title: string; commander: string; openedAt: number; // ms
  severity: "critical" | "major" | "minor";
};

const features = tableFeatures({
  columnFilteringFeature, globalFilteringFeature, rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString, equalsString: filterFn_equalsString },
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

const rank = { minor: 1, major: 2, critical: 3 };
const tone = { minor: "", major: "q-badge--warning", critical: "q-badge--danger" };
const searchable = ["title", "commander", "severity"];
const ago = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** The same person gets the same colour on every page. */
const hueOf = (id: string) => ([...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 6) + 1;
const initials = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  if (!q) return <span>{text}</span>;
  const parts = [];
  let from = 0;
  for (let i = text.toLowerCase().indexOf(q); i > -1; i = text.toLowerCase().indexOf(q, from)) {
    parts.push(text.slice(from, i), <mark key={i} className="q-mark">{text.slice(i, i + q.length)}</mark>);
    from = i + q.length;
  }
  return <span>{parts}{text.slice(from)}</span>;
}

const col = createColumnHelper<typeof features, Incident>();
const columns = col.columns([
  col.accessor("title", {
    header: "Incident", sortFn: "alphanumeric",
    cell: ({ getValue, table }) => <Highlight text={getValue()} query={table.store.state.globalFilter ?? ""} />,
  }),
  col.accessor("severity", {
    header: "Severity", sortDescFirst: true,
    sortFn: (a, b) => // by urgency, not A to Z; newest first within a level
      rank[a.original.severity] - rank[b.original.severity] || a.original.openedAt - b.original.openedAt,
    cell: ({ getValue, table }) => (
      <span className={`q-badge ${tone[getValue()]}`}><Highlight text={getValue()} query={table.store.state.globalFilter ?? ""} /></span>
    ),
  }),
  col.accessor("commander", {
    header: "Commander", sortFn: "alphanumeric", filterFn: "equalsString",
    cell: ({ getValue, table }) => (
      <span className="q-row" style={{ "--gap": "8px" } as React.CSSProperties}>
        <span className="q-avatar q-avatar--sm" data-hue={hueOf(getValue())} aria-hidden>{initials(getValue())}</span>
        <Highlight text={getValue()} query={table.store.state.globalFilter ?? ""} />
      </span>
    ),
  }),
  col.accessor("openedAt", {
    header: "Opened", sortDescFirst: true, // first click: newest first
    cell: ({ getValue }) => (
      <time dateTime={new Date(getValue()).toISOString()} title={new Date(getValue()).toLocaleString()}>
        {ago.format(-Math.round((Date.now() - getValue()) / 3_600_000), "hour")}
      </time>
    ),
  }),
]);

/** `incidents` must be a stable reference: state, a query result or a memo. */
export function IncidentTable({ incidents }: { incidents: Incident[] }) {
  const table = useTable({
    features, columns, data: incidents,
    globalFilterFn: "includesString",
    getColumnCanGlobalFilter: (c) => searchable.includes(c.id),
    enableSortingRemoval: false, // the table always has an order
    initialState: { sorting: [{ id: "severity", desc: true }] }, // opens on what needs someone
  });
  const rows = table.getRowModel().rows;
  const query = table.state.globalFilter ?? "";
  const commander = table.getColumn("commander")!;
  const chosen = (commander.getFilterValue() as string | undefined) ?? "";
  const clear = () => { table.setGlobalFilter(""); commander.setFilterValue(undefined); };
  const people = [...new Set(incidents.map((i) => i.commander))].sort();

  return (
    <section className="q-card q-card--flush" aria-labelledby="incidents">
      <div className="q-row" style={{ padding: "16px 16px 12px" }}>
        <h2 className="q-h3" id="incidents">Incidents</h2>
        <span className="q-badge" role="status">
          {query || chosen ? `${rows.length} of ${incidents.length}` : incidents.length}
        </span>
      </div>
      <div className="q-toolbar">
        <div className="q-field-wrap">
          <input className="q-field" type="search" aria-label="Search incidents"
            placeholder="Search incident, commander or severity"
            value={query} onChange={(e) => table.setGlobalFilter(e.target.value)} />
        </div>
        <select className="q-field q-select" aria-label="Commander" value={chosen}
          onChange={(e) => commander.setFilterValue(e.target.value || undefined)}>
          <option value="">Any commander</option>
          {people.map((p) => <option key={p}>{p}</option>)}
        </select>
        {(query || chosen) && <button className="q-btn q-btn--ghost q-btn--sm" onClick={clear}>Clear</button>}
      </div>
      {rows.length === 0 ? (
        <div className="q-empty">
          <h3 className="q-h4">No incidents match</h3>
          <button className="q-btn q-btn--outline q-btn--sm" onClick={clear}>Clear search and filters</button>
        </div>
      ) : (
        <div className="q-table-wrap">
          <table className="q-table q-table--inset q-table--hover">
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((h) => {
                    const dir = h.column.getIsSorted();
                    return (
                      <th key={h.id} aria-sort={dir ? (dir === "asc" ? "ascending" : "descending") : undefined}>
                        <button className="q-sort" onClick={h.column.getToggleSortingHandler()}><table.FlexRender header={h} /></button>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} data-attention={row.original.severity === "critical" ? "danger" : undefined}>
                  {row.getAllCells().map((cell) => <td key={cell.id}><table.FlexRender cell={cell} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
```
