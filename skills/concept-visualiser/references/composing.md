# Choosing and composing

## When the choice is not obvious

| Request | Draw |
| --- | --- |
| A comparison ("SQL or NoSQL") | A `diagram` with one group for each side and the same parts in the same order, so differences line up. For "which should I use", a `diagram` of two or three `decision` nodes that ends in the options |
| Layers ("the network stack") | A `diagram` with `"direction": "down"`, one node per layer, and labels saying what is added or removed between them |
| A cycle ("the event loop") | A `diagram` whose last arrow returns to the start |
| State ("an order's life") | A `diagram` with a node for each state and arrows named after what causes the change |
| An algorithm | `frames` on one small example, with the same data throughout |
| A system design | A `diagram` of the parts. For more depth, a `board` that adds a `sequence` for its hardest request |
| An abstract idea ("eventual consistency") | `frames` or a `sequence` of one concrete case: two copies, one write, and what each reader sees |
| Numbers and trends | None of these. Use a chart |

## Make the idea visible

- **Start from the misunderstanding.** What do people get wrong about this? Give that part the `accent`. For OAuth it is who sees the password.
- **Show the unhappy path if it is the point.** CI/CD without the failure arrow is only a row of boxes. Without it being the point, leave it out.
- **Use a concrete example.** "GET /abc" beats "request". Real keys beat "item 1".
- **Use the reader's words.** Say what a part does before naming the product. "Cache, popular links in memory" works for more people than "Redis cluster".
- **Keep the level even.** "Frontend" next to "JWT signature check" mixes two pictures.
- **Label arrows with what moves or why**, not "calls" or "uses". Leave the label off when it is obvious.

## Too big for one picture

A request such as "visualise Kubernetes" has more than one idea. Choose the one a newcomer needs first, draw it well, and offer the next in one line. If the user asked for everything, or for depth, make a `board`: an overview first, then one picture for each part that needs it, using the same names throughout. The canvas has room for as many as the subject needs, but each must earn its place with its own takeaway.

## Fixing warnings

| Warning | Fix |
| --- | --- |
| Too many nodes (images only) | Merge parts that act together. Three servers are one "Servers" node |
| Too many arrows | Remove those that only say "is related to", and return arrows that say nothing new |
| Arrows cross | Move a node into a group, list nodes in another order, or set `direction` |
| No room for a label | Shorten it, or say it in `detail` |
| Text will be small, or the picture is tall | Try the other `direction`, put stages in groups so the flow wraps, or deliver the `.html` page |

## Being right

Check facts you would not bet on: protocol order, default values, algorithm steps. Work through the example in `frames` by hand or with a few lines of code, since one wrong cell ruins the lesson. When practice varies, draw the common case and say so in `note`.
