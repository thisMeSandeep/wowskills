# Picture format

One JSON object. Unknown fields are errors. Every picture has:

| Field | Use |
| --- | --- |
| `type` | `diagram`, `sequence` or `frames`. Required |
| `title` | The concept, under 50 characters. Required |
| `takeaway` | The one thing to understand, under 130 characters. Required |
| `note` | Small print: assumptions, variations, which version of a protocol |

`tone` can be set on most parts: `accent` (look here), `good`, `bad` or `quiet`. Without it a part is neutral. The drawing is grey and white on purpose, so colour is the loudest thing in it. Use it on the few parts the takeaway is about: usually one path or one to three parts. If everything is coloured, nothing stands out.

## diagram

```json
{
  "type": "diagram",
  "title": "How a cache speeds up reads",
  "takeaway": "Most reads stop at the cache and never reach the database.",
  "nodes": [
    { "id": "app", "label": "App", "kind": "service" },
    { "id": "cache", "label": "Cache", "detail": "Recent answers, in memory", "kind": "store", "tone": "accent" },
    { "id": "db", "label": "Database", "kind": "store" }
  ],
  "edges": [
    { "from": "app", "to": "cache", "label": "look here first", "tone": "accent" },
    { "from": "cache", "to": "db", "label": "only on a miss", "dashed": true }
  ],
  "steps": [
    { "title": "A hit", "text": "The answer is in memory, so it returns at once.", "focus": ["app", "cache"] }
  ]
}
```

- **nodes**: `id` and `label` (under 26 characters) are required. `detail` is one short line. `group` is a group id. `kind` sets the icon or shape: `step` (default, a plain card), `service`, `person`, `store`, `queue`, `external`, `decision`, `start`, `end`.
- **edges**: `from` and `to`. `label` is two to four words. `dashed` is for optional, later or background work; let the label say which.
- **groups**: `id`, `label` and optional `direction`. They nest one level. Order inside a group runs across the main direction, so stages read well: a `down` diagram has groups that run `right`.
- **steps**: `title`, `text` and `focus`, a list of node ids. The page fades everything else. Arrows between focused nodes stay lit.
- **direction**: `right` or `down`. Leave it out and the script takes the one that reads larger.

Nodes are placed by following the arrows, and ties keep the order you list them in. Arrows that loop back are fine.

## sequence

- **actors**: `id`, `label`, and optional `detail` and `kind`. Listed left to right; put those who talk most next to each other.
- **messages**: `from`, `to` and `label` (under 38 characters), in order. Optional: `detail` (what is carried or why), `when` (a condition, shown as "If …"), `phase` (a heading shared by consecutive messages), `reply` (dashed) and `tone`. Use the same `from` and `to` for work done inside one actor.

Messages are numbered, and each becomes a step on the page.

## frames

```json
{
  "type": "frames",
  "title": "Binary search",
  "takeaway": "Each look throws away half of what is left.",
  "frames": [
    { "title": "Look in the middle", "text": "We want 23. The middle is 12, so the left half cannot hold it.",
      "rows": [{ "label": "Sorted list", "index": true, "cells": [2, 5, { "text": "12", "tone": "accent" }, 23, 38] }] },
    { "title": "Look in the middle again", "text": "Two are left. The first is 23.",
      "rows": [{ "label": "Sorted list", "index": true, "cells": [{ "text": "2", "tone": "quiet" }, { "text": "5", "tone": "quiet" }, { "text": "12", "tone": "quiet" }, { "text": "23", "tone": "good" }, 38] }] }
  ]
}
```

- **frames**: `title`, `rows` and optional `text`.
- **rows**: `cells`, with optional `label` and `index` (numbers under the cells).
- **cells**: text, a number, `null` for empty, `{ "text", "tone" }`, or a list of these stacked in one cell.

The image shows all frames side by side; the page plays them one at a time. `columns` sets how many sit in a row.
