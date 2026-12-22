# Validation

## What the check covers

`check.mjs` exits with an error when:

- a field, kind, type or reference is invalid, or nesting loops;
- a verified edge or step has no evidence, or an inferred one has no reason;
- a file does not exist under the repository root;
- quoted text is not in the file, is ambiguous, or is on a different line. `--fix` repairs line numbers.

It warns about crowded views, unconnected nodes, flow steps with no matching edge, evidence that belongs to neither end, and too many inferred edges. It also lists imports between mapped files with nothing connecting their nodes. Each is either a missing relationship, often a `minor` one, or one worth naming in `meta.omitted`.

Under "Clutter" it lists pictures that will be hard to read, with counts. Treat these as defects. [Clear pictures](design.md) explains each limit and its fix.

## What you need to check

The script cannot tell whether a quote supports its claim. Review these yourself:

1. **Direction.** Read five edges aloud as "from, type, to". Choose the ones the answer depends on.
2. **Resolution.** For the key calls, confirm that the name refers to the function you linked and not to another with the same name.
3. **Flow order.** Walk each flow against the code. Look for an early return, an awaited call, or middleware that changes the order.
4. **Conditions.** If a step runs only sometimes, it needs `when`.
5. **Summaries.** Each should still be true if the reader opens the file. Remove claims about performance, intent or history unless the source states them.
6. **Both sides.** Each message edge should have its sender and receiver, or be marked inferred.
7. **Absence.** "Nothing else writes to this" needs a search, not an impression.

Then test it as a newcomer. Using only the page, can you say what the system does, where it starts, and answer the question in `meta.question`? If not, fix the summaries or the first view before adding nodes.

## Look at the page

- Every view passes the five questions in [clear pictures](design.md#look-at-it).
- Expanding a group explains something the closed group did not.
- Searching for the name a newcomer would try finds the right node.
- Each flow plays from start to end.

## Before sharing

Source snippets are included unless you pass `--no-source`. Check that no quote contains a secret, and do not upload a map of private code without permission.

## Updating a map

Run `check.mjs --fix` against the new code. Moved lines are repaired. Text that can no longer be found means the code changed, so read it again before editing the quote. Then review `git diff --stat` from `meta.commit` for new files in scope, update `commit` and `generated`, and rebuild with `--force`.
