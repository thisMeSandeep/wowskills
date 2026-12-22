# Clear pictures

A map fails when the reader sees everything at once. Being correct is not enough: each view has to answer one question at a glance and leave the rest a click away. Plan the pictures before writing views, and check them after building.

Do not write your own HTML or restyle the template. Colour, type, spacing and layout are already handled. What makes a page clear or cluttered is what you put in `graph.json`: how parts are grouped, which lines are drawn, and how things are named.

The page is grey and white on purpose. A small dot on each label shows the type of relationship, and a line takes its colour only when the reader selects it, points at it or reaches it in a flow. So colour will not rescue a tangled view: it has to read well in grey.

## Plan each view first

Write one sentence for each view: "After five seconds the reader knows that ___." For example, "a purchase goes through the API, then a queue, then the worker". Then:

1. List the parts that sentence needs. They are the view.
2. List the lines it needs. They are the main edges. Mark other true relationships `"minor": true`.
3. If the sentence contains "and also", make two views.

If you cannot write the sentence, you have an inventory, not a view. Go back to the question.

## Limits

`check.mjs` measures these and reports what exceeds them under "Clutter". They apply to each view as it opens, and to the inside of each group.

| What | Aim for | When it is over |
| --- | --- | --- |
| Parts on screen | 5–9, at most 12 | Group by responsibility, close groups, or split the view |
| Lines on screen | About one per part, at most 1.5 (8 is always fine) | Mark supporting lines `minor`, or filter with `layers` |
| Lines at one part | 6 | It is a hub: see below |
| Participants in a flow | 3–6, at most 8 | Use files or modules instead of functions |
| Steps in a flow | 5–12, at most 15 | Drop steps that decide nothing, or split by outcome |
| Node label | 1–3 words, at most 28 characters | Put the rest in the summary |
| Edge label | 2–4 words, at most 28 characters | Put the rest in `note` |
| Summary | One sentence, at most 120 characters | Put the rest in `role` or `notes` |
| Nodes marked `entry` | 1–3 | Keep the places a newcomer should start |

Reaching a limit by deleting true findings is the wrong fix. Move them down a level, into the details panel or behind `minor`.

## Main and minor lines

A `minor` edge is hidden until the reader selects one of its ends or turns on "Secondary" in the sidebar. It keeps its evidence and still appears in the details panel. The layout ignores it, so the main path comes out straight.

Main: the path the work takes, the reads and writes that hold the result, and calls to other systems.

Minor: helpers, logging, configuration, shared types, validation used everywhere, tests, and a second route between parts that are already connected.

Keep at least one main edge on each part, or it floats alone in the view. If a surprising dependency is the point of the map, such as a cycle or a layer violation, it is a main edge.

## Fix common problems

| What you see | Cause | Fix |
| --- | --- | --- |
| Lines everywhere, no obvious start | Every relationship has equal weight | Choose the main path; mark the rest `minor` |
| One part with lines to everything | A shared utility or a "core" group that does too much | Make its lines `minor` and say in `role` that most parts use it, or split the group by job |
| A long row of small, similar cards | Files listed without grouping | Group by what they do for the reader |
| Groups named `utils`, `lib`, `src` | Folders copied into the map | Name the responsibility: "Price rules", not "lib" |
| Two cards called `index.ts` | File names used as labels | Label with the role, "Checkout routes"; `file` already records the path |
| Text too small to read on opening | Too many groups open at once | Remove `expand`; give each busy group its own view with `only` |
| Labels such as "3 links" everywhere | Edges between closed groups merged | Fine on an overview. If the difference matters, open one group in its own view |
| A wide, mostly empty sequence | A participant for each function | Use the file for its functions and show inner work with `from` equal to `to` |
| Many views that look alike | Views made by folder | Keep the views that answer a question; three to five is usually enough |

## Views that work together

- **Overview**: only the parts that run or store something, all closed. No `expand`.
- **One view for each busy area**: `only` set to the group's children, not the group plus everything around it.
- **One sequence for each important job**.

Put the most important view first. Titles say what the reader learns: "How an order is paid", not "Module graph 2".

## Words on cards

A summary says what the part is responsible for, in words a newcomer knows.

- Poor: "Order service module that handles order-related functionality."
- Good: "Reserves seats and charges the card. The only place an order is created."

Do not repeat the label or the kind, list every function, or praise the code. Avoid "handles", "manages" and "various" when a specific verb exists.

## Before and after

A view of six files drew 13 lines: the command-line script called four files, a checks file called four more, and three files shared a signal library. Every edge was true, and the pipeline could not be seen.

The question was how a score becomes audio. Six lines answer it: script to score, synthesiser and checks, and from those to the instrument tables and signal library. The other seven became `minor`. The layout went from a tall tangle at 74% to three columns at full size, and selecting the checks file still shows everything it uses.

## Look at it

Take a screenshot of every view, not just the first. With a browser tool, open the page. Without one, an installed Chrome or Chromium can do it:

```sh
CHROME --headless --window-size=1440,900 --virtual-time-budget=3000 --screenshot=view.png "file:///ABSOLUTE/codebase-map.html#view=VIEW_ID"
```

View each image and answer honestly:

1. Can you say the view's sentence from the picture alone?
2. Is there an obvious place to start, and one main direction to read?
3. Is all text readable without zooming?
4. Can you follow each line from end to end without losing it?
5. Would removing any part or line leave the answer intact? Then move it out.

If any answer is wrong, change `graph.json`, then check and build again. Usually one or two rounds are enough.
