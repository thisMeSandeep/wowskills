# Scope and views

Decide three things before tracing: what is inside the map, how deep it goes and how it is drawn.

## Scope

| Request | Include | Leave out |
| --- | --- | --- |
| Whole codebase | Every deployable part, its main modules, stores and external services | Function detail, except in flows |
| A module or feature | Its files, direct callers, direct dependencies | The inside of those neighbours |
| A request or execution flow | Everything on the path, including middleware and error branches | Code the path never reaches |
| One function | Its callers, what it calls, the state it touches | Callers of callers, unless they explain why it runs |
| Auth | Where identity is created, checked, stored, refreshed and revoked | Business logic after the check passes |
| Data flow | Each place the data is created, changed, copied, stored or sent | Control flow that does not touch it |
| Events | Publishers, channels, subscribers and delivery rules | Internals of unrelated handlers |

Show the edge of the scope. A neighbour you did not open can be one collapsed node whose summary says so.

## Depth

Levels are a guide. Nest with `parent` and let readers open what they need.

1. **System**: apps, services, stores, external systems, people.
2. **Modules**: groups of files with one responsibility.
3. **Files**.
4. **Classes and functions**, when a reader must tell them apart to follow the answer.
5. **Logic inside a function**: put it in `notes`, `members` or flow steps, not in more nodes.

Skip levels that add nothing. A small library may go straight from modules to functions. Go deep only along the question: a map of the login flow might open `session.ts` down to functions and leave `billing` as one node.

Rough sizes that stay readable:

| Codebase | Nodes in total | Nodes in each view |
| --- | --- | --- |
| Under 30 files | 15–40 | 4–8 |
| 30–300 files | 30–90 | 5–9 |
| Larger | 50–150, with several views | 6–12 |

These are ceilings, not targets. Lines crowd a picture before nodes do; [clear pictures](design.md) has the limits for both.

If a group needs more than about 14 children, its children need a level of grouping.

## Choose a visual model

The page supports three models. Each entry in `views` picks one, and a map can have several.

| Reader's question | Model | Setup |
| --- | --- | --- |
| What are the parts and how do they relate? | `graph` | Top-level nodes, all layers |
| What depends on what? | `graph` | `"layers": ["structure"]` |
| What happens, in what order? | `sequence` | A flow. The reader can switch it to the map |
| Where does this data go? | `graph` | `"layers": ["data", "message"]`, with stores and external systems as nodes |
| How do services talk? | `graph` | `"layers": ["message"]` |
| What contains what? | `tree` | `expand` the first level or two |

A useful default is an overview graph, one focused graph per area that matters, and a sequence for each flow. Give every view a title that says what it answers and a one-sentence description. The first view is what opens.

Avoid a tree for dependencies: shared parts would need duplicates, and cycles do not fit. In a graph each component appears once, with every relationship attached to it.

## Reading direction

Leave `direction` out and the viewer picks whichever gives larger text. Set `"right"` for pipelines and `"down"` for layered architectures when the direction itself carries meaning.
