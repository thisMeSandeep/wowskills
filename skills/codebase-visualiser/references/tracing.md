# Tracing

## Order of reading

1. Run `overview` and `seams`. Read the README, manifests, container files and the entry points they name.
2. Write down the expected top-level parts in a sentence or two. Treat it as a guess to test.
3. Pick the entry point closest to the question. For "what happens when a user pays", that is a route or a button, not `main`.
4. Follow calls until you reach a boundary: a response, a write, a message or an external service.
5. Return to the branches you skipped. Include the ones that change the answer, such as a failed check or a cache hit.
6. Compare with your guess and fix the grouping.

Use `outline` before opening a long file, then read only the functions on the path. Read whole files when they decide something: routers, wiring, middleware order, state machines.

## What proves a relationship

| Claim | Good evidence |
| --- | --- |
| A calls B | The call line in A. Also check which B that name resolves to |
| A imports B | The import line |
| A extends or implements B | The declaration |
| A reads or writes a store | The query or file operation, not the client being created |
| A requests service B | The request line, plus the route in B that matches its method and path |
| A publishes, B subscribes | Both lines, using the same topic or event name |
| A creates B | The constructor or factory call |
| Framework calls A | The registration: route table, decorator, config entry, naming convention |

An import line can support a `calls` edge if you have seen a call. Quote the call instead where you can.

Point edges in the direction of the action: `subscriber subscribes queue`, `publisher publishes queue`, `handler reads database`.

## Links that searching for imports misses

- **Framework routing**: the file path, decorator or route table is the caller. Quote it.
- **Middleware**: order is behaviour. Trace registration order and represent it in the flow.
- **Dependency injection**: find the binding that maps an interface to a class. If there are several, show each with the condition that selects it.
- **Events, signals and hooks**: search the event name as a string across the repository. Register both sides, including listeners in other packages.
- **Frontend to backend**: match the HTTP method and the full path, including base URLs, proxies and rewrites. For RPC, tRPC or GraphQL, match the procedure or field name.
- **Queues and schedules**: the producer and consumer often run in different processes. Make the queue its own node and mark the step `async`.
- **Generated clients**: link to the schema that generates them, not to the generated file.
- **Dynamic dispatch**: reflection, plugin folders, dispatch tables and string-built imports. Read the code that builds the name. If the possible targets are still unclear, use `inferred`.
- **Database triggers and migrations**: behaviour may live in SQL.
- **Configuration and flags**: note which path runs by default and what switches it.

## Verified or inferred

Use `verified`, the default, only when you can quote the source. Use `inferred` for a claim based on naming, convention, documentation or a runtime value you cannot see. Its `why` says what suggests it and what would confirm it:

> The topic name comes from `ORDERS_TOPIC`, which is not set in the repository. Both services use that variable. The deployed configuration would confirm it.

Comments and READMEs can be out of date. They suggest where to look and do not prove behaviour.

## Large repositories

- Let the scripts do the wide pass. Their output is capped; use `--limit` to see more of a section, and redirect `--json` to a file and query that instead of printing it.
- Scope `seams` and `deps` to a directory once you know which one matters.
- Rank files by the question first, then by how many files import them. Skip tests until you need an example of intended use.
- Record each finding in `graph.json` straight away. Before opening a file, check whether a node already covers it.
- Stop expanding a branch when another level would not change the answer. Summarise it as one node.
- For a monorepo, map the packages first and then open only the ones in scope.
- Lock files, build output, vendored code, minified files and files marked as generated are skipped. The overview reports how many. Use `--include PATH` if one matters.

Say in `meta.coverage` which parts you read closely, which you mapped from outlines, and put what you left out in `meta.omitted`.

## Cycles and shared parts

Give a shared component one node and connect everything to it. Do not copy it. If nearly everything uses it, as with a logger, say so in its `role` and omit most of those edges, listing the omission in `meta.omitted`.

Draw cycles as they are. The viewer handles them and labels nodes that import or call their way back to themselves. In `notes`, say whether a cycle is harmful, such as an import cycle that depends on load order, or intended, such as recursion or a retry.

## Languages

`scan.mjs` resolves imports inside the repository for JavaScript and TypeScript (with path aliases and workspaces), Vue, Svelte, Astro, Python, Go, Java, Kotlin, Scala, C#, Rust, Ruby, PHP, C, C++, Objective-C, Dart, Shell and Protobuf. Some limits matter:

- Go, C# and JVM wildcard imports resolve to a directory, shown with a trailing slash.
- Swift and Elixir have no file-level imports to resolve, and Rails loads by name. Search for class names there.
- For any other language, the survey still lists files and manifests. Trace with ordinary search, and check the result the same way: `check.mjs` verifies quotes in any text file.
