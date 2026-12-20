# Workflows

Each plan lists what to run, what to trace and what to draw. Adapt them.

## "Help me understand this codebase"

1. Run `overview` and `seams`. Read the README, manifests and entry points.
2. Make one top-level node for each thing that runs separately, each store and each external service. Libraries shared by several apps get one node each.
3. Run `overview --depth 3` if the top directories are too coarse. Open each main app to its modules, and name them by responsibility.
4. Choose one to three jobs the system exists to do, and trace each from entry to result.
5. Views: an overview, a focused graph for the densest app, and a sequence for each job.

## "What happens when this API endpoint is called?"

1. Find the route in `seams`. Quote its registration and note the method and full path.
2. List middleware in the order it runs, including what is registered globally.
3. Trace the handler through validation, services, stores and external calls to the response.
4. Add steps with `when` for the failures a caller can see: rejected input, not authorised, not found.
5. Views: the sequence first, then a graph of the same parts.

## "How does authentication work?"

1. Search for sign-in, token, session, cookie and middleware code, then find where identity is *read*, not just created.
2. Make separate flows for signing in, checking a later request, and refreshing or signing out, where they exist.
3. Show stores for sessions, keys and users. Put expiry times and cookie flags in `notes`, with the source quoted as evidence on the edge that sets them.
4. Show where authorisation happens as its own node if it is separate. State any route you found without a check as an observation, not as a vulnerability, unless you have confirmed its effect.

## "What does this function touch?"

1. Run `outline` on its file, then search the repository for its name to find callers. Confirm each one refers to this function.
2. Read the whole body. List calls, reads, writes and thrown errors.
3. Draw callers, the function and its dependencies, with state as stores. Nothing further out.
4. Put the internal logic in a short flow in which some steps go from the function to itself.

## "How do the frontend and backend talk?"

1. Use `seams` to list HTTP clients and routes, and pair them by method and path. Include the proxy or base URL that joins them.
2. Make one edge per meaningful exchange, with `requests` and evidence from both sides.
3. Add sockets and server-sent events with `streams`, or `publishes` and `subscribes`.
4. List calls with no matching route, and routes nobody calls, in `notes`.

## "Show me the events" or "How do the WebSockets work?"

1. Collect every event name from `seams`, then search each name to find all senders and listeners.
2. Make a `queue` node for each topic, or one for the bus if there are many small events.
3. Trace one message from its source to the screen or store. Mark steps that do not wait as `async`.
4. Record reconnection, retries, ordering and duplicate handling in `notes`, if the code deals with them.

## "Is the dependency structure healthy?"

1. Use `overview` for cycles, widely shared files and directory dependencies.
2. Draw modules with `imports` edges and set `"layers": ["structure"]`.
3. For each cycle, find the import that could be cut and describe it in `notes`.
4. Separate what you measured from what you recommend.

## "Update this map"

Follow "Updating a map" in [validation](validation.md). Keep existing ids so saved links to nodes still work.
