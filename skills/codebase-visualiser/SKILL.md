---
name: codebase-visualiser
description: Turn a codebase into an interactive, zoomable map in one standalone HTML file, with expandable nodes, labelled relationships, step-by-step flows and source evidence. Use when someone wants to understand, explore, onboard to, diagram or visualise a repository, module, request lifecycle, auth or data flow, event system, dependency graph or call path, in any language. Also use to update an existing map after code changes.
---

# Codebase Visualiser

Build a mental model of the code, then hand it over as a map someone can explore. You do the understanding. The scripts survey the repository, check your claims against the source and build the page. They need Node.js 18+ and nothing else: no install, network or API key. They only read the repository.

The result is a graph of nodes and edges in `graph.json` and a single HTML file. Its reader can expand groups, follow relationships, search, play a flow step by step and see the quoted code behind each claim.

## Two rules

1. **Every relationship comes from code you have seen.** A verified edge quotes the line that proves it. If you believe something but could not confirm it, mark it `inferred` and say why. Never fill a gap with what such a system usually does.
2. **Structure is not execution.** An import shows that one file can use another. It does not show that a call happens, or when. Use `imports` and other structural types for the first, and `calls`, `reads`, `publishes` and other runtime types for the second.

## Workflow

Replace SKILL_DIR with the folder containing this file and REPO with the repository root. Quote paths that contain spaces.

### 1. Settle the question

State in one sentence what the reader should understand afterwards, such as "how a login request becomes a session". Infer it from the request and the repository. Ask only if different answers would lead to clearly different maps, and ask once. For "visualise this codebase", map the architecture and add flows for its one to three most important jobs. Use [scope and views](references/scope.md) to choose depth and a visual model.

### 2. Survey

```sh
node "SKILL_DIR/scripts/scan.mjs" overview REPO
node "SKILL_DIR/scripts/scan.mjs" seams REPO
```

`overview` lists entry points, large directories, shared files, cycles and unresolved imports. `seams` lists routes, HTTP calls, events, sockets, queues and storage: the links that imports do not show. Both are pattern matches, so treat them as leads. Read the README and the main config files as well.

### 3. Trace

Start at an entry point and follow what matters to the question. Read code where decisions happen, and use these commands for the rest:

```sh
node "SKILL_DIR/scripts/scan.mjs" outline REPO src/server.ts
node "SKILL_DIR/scripts/scan.mjs" deps REPO src/server.ts --direction out --depth 2
```

Write nodes and edges to `graph.json` as you go, copying the proving line into `evidence.text`. This keeps your findings out of your context and stops you reading files twice. [Tracing](references/tracing.md) covers dispatch through frameworks, dependency injection, events, large repositories and monorepos.

### 4. Shape the map

Follow [the graph format](references/graph.md). Group by responsibility, not by folder, unless the folders already say it. Open with about 5 to 12 nodes and put detail inside them. Write each summary to say what a part is for, not what its name already says. Add a flow wherever order matters.

Save `graph.json` and the page in the user's output folder, not in the skill folder. Do not add them to the repository being mapped unless asked.

### 5. Verify

```sh
node "SKILL_DIR/scripts/check.mjs" graph.json --root REPO --fix
```

This checks the format, finds every quoted fragment in the source, fills in line numbers and lists imports between mapped files that you left out. Fix all errors. Fix each warning or decide that it is intended. The check proves that a quote exists, not that it means what you said, so also do the manual review in [validation](references/validation.md).

### 6. Build and look

```sh
node "SKILL_DIR/scripts/build.mjs" graph.json codebase-map.html --root REPO
```

The page includes a few source lines around each citation. Use `--no-source` if it will be shared with people who should not see the code; names, paths and summaries remain. If you have a browser tool, open the page and check the first view, one expansion and one flow. Otherwise say that you did not look at it.

### 7. Deliver

Give the path to the page, the answer to the question in a few sentences, and where to start exploring. State what was left out and anything inferred. Keep `graph.json`: to update the map after code changes, run the check with `--fix`, then re-trace whatever it reports as missing.

The page is a snapshot. Expanding a node reveals analysis already stored in it and never reads the code again, so do not describe it as live.

## More

- [Workflows](references/workflows.md): worked plans for architecture, request, auth, function, event and frontend-to-backend questions, and for updating a map.
- [example.json](assets/example.json): a small complete graph that maps this skill's own scripts. Build it with `--root SKILL_DIR` to see the result.
