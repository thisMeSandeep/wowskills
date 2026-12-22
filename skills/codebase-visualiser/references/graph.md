# Graph format

One JSON object. Unknown fields are errors, so typos surface early.

```json
{
  "version": 1,
  "meta": {
    "title": "Ticket shop",
    "question": "How does a purchase become a ticket?",
    "summary": "A web app takes payments and a worker issues the tickets.",
    "coverage": "Read the API and worker in full. The web app was mapped from outlines.",
    "omitted": ["Admin pages", "Edges to the logger, which every file uses"],
    "commit": "4f1c2ab",
    "sourceUrl": "https://github.com/acme/shop/blob/4f1c2ab/{file}#L{line}"
  },
  "nodes": [
    { "id": "api", "label": "API", "kind": "service", "summary": "Accepts orders and takes payment." },
    {
      "id": "create-order", "label": "createOrder", "kind": "function", "parent": "api",
      "summary": "Reserves seats, charges the card and queues ticket creation.",
      "role": "The only place an order is created.",
      "file": "api/orders.ts", "text": "export async function createOrder(", "entry": true
    },
    {
      "id": "charge", "label": "chargeCard", "kind": "function", "parent": "api",
      "summary": "Takes payment through the card provider and returns the receipt.",
      "file": "api/payments.ts", "text": "export async function chargeCard("
    },
    { "id": "jobs", "label": "ticket-jobs", "kind": "queue", "summary": "Paid orders waiting for tickets." }
  ],
  "edges": [
    {
      "from": "create-order", "to": "charge", "type": "calls", "label": "take payment",
      "evidence": [{ "file": "api/orders.ts", "text": "const receipt = await chargeCard(card, total)" }]
    },
    {
      "from": "create-order", "to": "jobs", "type": "publishes", "label": "paid order",
      "evidence": [{ "file": "api/orders.ts", "text": "await jobs.add('issue', { orderId })" }]
    }
  ],
  "flows": [
    {
      "id": "purchase", "title": "Buying a ticket",
      "steps": [
        {
          "from": "create-order", "to": "jobs", "type": "publishes", "label": "Queue the ticket",
          "phase": "After payment", "data": "{ orderId }", "async": true,
          "evidence": [{ "file": "api/orders.ts", "text": "await jobs.add('issue', { orderId })" }]
        }
      ]
    }
  ],
  "views": [
    { "id": "overview", "title": "System overview", "model": "graph", "description": "The running parts and what passes between them." },
    { "id": "purchase", "title": "Buying a ticket", "model": "sequence", "flow": "purchase" }
  ]
}
```

## meta

`title` and `summary` are required. `sourceUrl` is optional and turns paths into links. It takes a web or editor address such as `vscode://file/abs/path/{file}:{line}`; an editor address exposes your local path, so use it only for personal maps. `generated` defaults to today's date.

## nodes

| Field | Use |
| --- | --- |
| `id`, `label`, `kind`, `summary` | Required. Label: under 28 characters. Summary: one sentence, under 120 characters, or the card cuts it off |
| `parent` | The containing node. Nesting is what makes a node expandable |
| `file` | Path from the repository root. Required for `file`, `class` and `function` |
| `text` | The definition as written in the source. Required for `class` and `function` |
| `line`, `endLine` | Leave `line` out and `--fix` finds it from `text` |
| `role` | Its place in the larger system, or why it exists |
| `notes` | Behaviour worth knowing: limits, retries, surprises. New lines start paragraphs |
| `members` | Important functions that do not need their own node: `name`, `summary`, `text`, `line`. Searchable |
| `entry` | `true` for the one to three places a newcomer should start |
| `confidence`, `why` | See below |

Kinds: `system`, `app`, `service`, `module`, `file`, `class`, `function`, `type`, `component`, `route`, `job`, `queue`, `store`, `config`, `external`, `actor`, `test`. A `module` is any group of related code, whether or not it is a folder.

## edges

`from`, `to` and `type` are required. `label` says what is called or carried, in two to four words. `note` holds a longer explanation. `"minor": true` marks a supporting relationship: it stays hidden until one of its ends is selected. See [clear pictures](design.md) for which edges to mark.

| Layer | Types |
| --- | --- |
| Structure: true at rest | `imports`, `extends`, `implements`, `configures`, `depends`, `tests` |
| Control: something runs | `calls`, `creates`, `renders`, `triggers`, `handles`, `spawns` |
| Data: something moves | `reads`, `writes`, `passes`, `returns`, `transforms` |
| Messages: crosses a process or bus | `requests`, `responds`, `publishes`, `subscribes`, `streams`, `communicates` |

Connect the most specific nodes you have. When a group is closed, the viewer lifts its edges to the group and merges them, so never add a second, summary edge between the groups. Do not connect a node to something that contains it. If a runtime edge exists between two nodes, an extra `imports` edge is rarely useful.

## evidence and confidence

`evidence` is a list of `{ file, text, line?, endLine? }`. `text` is copied from the source; differences in spacing are ignored. Quote enough to be unique in the file, or give `line` as well. Text may span lines.

`confidence` is `verified` by default and requires evidence on edges and steps. With `"inferred"`, evidence is optional and `why` is required. Inferred relationships are dashed, marked with a question mark and can be hidden by the reader.

## flows

Steps run in order. Each has `from`, `to` and `label`, and may have:

| Field | Use |
| --- | --- |
| `type` | A runtime type. Defaults to `calls` |
| `detail` | What happens and why it matters |
| `data` | What is carried, such as `{ orderId }` |
| `when` | The condition, such as `the cart is empty`. Shown as "If …" |
| `phase` | A heading shared by consecutive steps |
| `async` | `true` when the sender does not wait |

Use `from` equal to `to` for work inside one component. Add `returns` or `responds` steps only when the result matters. Aim for 5 to 15 steps and at most about 8 participants; split longer flows by phase or outcome.

## views

`id`, `title` and `model` (`graph`, `tree` or `sequence`) are required. The first view opens by default.

| Field | Use |
| --- | --- |
| `description` | What the view shows, in one sentence |
| `expand` | Node ids that start open. Use sparingly; a separate view with `only` is usually clearer |
| `only` | Limit a graph to these nodes and whatever is inside them |
| `layers`, `types` | Start with only these kinds of edges |
| `flow` | Required for `sequence`. On a graph, opens with the flow ready to play |
| `direction` | `right` or `down`. Omit to let the viewer choose |
