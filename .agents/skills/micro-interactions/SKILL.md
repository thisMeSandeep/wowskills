---
name: micro-interactions
description: Design and implement purposeful micro-interactions (microinteractions) in any theme, component or stack, including web, mobile and desktop. Use proactively when building, redesigning or polishing interactive UI such as forms, navigation, lists, editors, dashboards, settings, product pages and feature previews, even when the user never mentions motion. Decide where feedback, transitions or miniature demonstrations would help and where to stay still. Also use for explicit requests about hover, focus, tap, gestures, loading, success, errors, transitions, tabs, toasts, counters, skeletons or animation polish. Skip unrelated logic, copy-only edits and static artwork.
license: MIT
metadata:
  collection: peacedesigns
  version: "1.1.0"
---

# Micro-interactions

When building UI, make the interaction decisions yourself. A developer asking for a file picker should get a clear response when a file lands, even if the brief only mentions file types. Keep the user's scope, style and technology choices. If asked to review, recommend changes. If asked to build, implement the useful ones without waiting for a separate motion request.

## Find the moment worth showing

Walk the shortest real path through the part you're changing. Inspect existing states, platform conventions and shared controls first. Work out where someone might pause, repeat an action, lose their place or misunderstand a feature.

| Question someone might ask | Where to respond | Smallest useful response |
|---|---|---|
| Did it register? | At the point of contact | Native press feedback or a thumb following a drag |
| What changed? | On the object that changed | Move a selection marker, update a label or accent the edited value once |
| Where did it go? | Between the old and new positions | Keep the moved item identifiable as neighbours close the gap |
| Is it working? Can I recover? | Beside the operation | Pending state, then a confirmed result or an actionable error |
| What does this feature do? | Inside its illustration or sample | Replay the feature's defining action on representative content |

For an unfamiliar component, finish this sentence internally. **“When [trigger] happens, [part] responds so the person can tell [outcome].”** If the last blank only says “it looks polished”, leave it still. If several answers compete, prioritise mistakes and missing outcomes, then orientation, then optional delight. Address each distinct need once. Use the same treatment for equivalent controls.

- **Add** feedback where the current UI leaves a real question unanswered. A copied link looks identical before and after copying. A short local confirmation earns its place.
- **Keep** existing feedback when it answers the question. A native checkbox that clearly changes state usually needs nothing else. In a dense table, mark the sorted column and keep the other headers quiet.
- **Skip** effects that imply a false action, divert attention from reading, replay during routine refreshes or slow repeated work. Avoid generic lifts on every surface, cascading entrances and animated counts on live data. A number the person is stepping themselves is different, because the movement confirms their own press. Respect requests for static UI. A clear instantaneous state change is a valid micro-interaction.

## Cover the state changes you build

Before writing a component, list the ways its state can change: control pending or finished, value stepped, view switched, item added or removed, content loaded. Then give each change a deliberate answer, which may be “instant”. Agents most often miss these:

| Moment | Default response |
|---|---|
| A button starts work that takes time | Swap its label to pending, then to the confirmed result, at a fixed width |
| Someone steps a quantity | Move only the digits that changed, up for more and down for less |
| Someone switches between sibling views | Slide one marker, swap the content and ease the height together |
| Something is removed and can be restored | Close the gap in the list and offer Undo in a toast |
| Waiting content arrives | Resolve a skeleton of the same size into the content in one step |
| An icon gains or clears a count | Grow the badge out of that icon |

Read [state transitions](references/transitions.md) before implementing any of these. It says when each should stay still and has tested recipes.

Judge the screen as a whole afterwards. One action should cause one main movement, near where the person is looking. If several parts move for the same reason, share the timing. If they move for different reasons, keep the one that answers the bigger question.

## Make the response specific to the feature

Look inside the component. What changes in the real world when this action works? Use that change as the visual idea. A saved filter might fold into a named chip. A split tool can separate a sample clip at the playhead. A reading position can follow the active heading in the margin. If you could swap two effects between unrelated features without losing meaning, look for a more specific cue.

For an exploratory surface such as a product tour, choose a moment that rewards curiosity. A static frame may already communicate the result while a short sequence explains how it happened. In a working tool, optimise for someone repeating the action all day. An explicit request for expressive motion can guide the style without changing this distinction.

## Choose the right ending

**Real actions follow real state.** Press feedback can start immediately. Commit on the platform's usual activation event. Bind the result to the control, model or request that owns it. A selected item stays selected. A successful save needs confirmation from the save operation. On failure preserve input, explain recovery and roll back any optimistic appearance. Ignore stale completions. Never gate navigation, input, focus or data changes on animation finishing.

**Illustrations can replay.** Where a product benefit is hard to see in a still image, build a legible miniature with real elements, native views or drawing primitives. Show the complete resting composition from the start. Animate the part that performs the feature. For example, in a template browser move the highlight to another category, update the miniature layouts, then settle back to the initial category. Keep the surrounding heading and frame still.

- Give each independent preview **one activation source of truth**. Combine eligible hover, keyboard focus or an explicit replay into a single run. Let children share its timeline. Crossing children or tapping after focus must not stack sequences.
- Stage cause, response and result. Let the eye see the result before returning exactly to rest. Run once per intentional activation. On interruption, cancel cleanly or finish the short run. Keep later replay possible.
- Use an existing meaningful focus target or provide a labelled replay control. A touch preview can play once on entering view if appropriate. Never intercept a first tap meant for a link. Keep simulated controls inert and distinguish the sample from a real action. Hover, focus and visibility alone must never perform a transaction.

## Tune the response

Start with the product's own motion tokens. In their absence, try these values and adjust at actual size and interaction speed.

| Behaviour | Starting point | What to watch |
|---|---|---|
| Press and release | 90 ms down, 150 ms back, 1–2 px travel | Keep the hit area and text stable |
| Change selection or reveal a small panel | 180 ms ease-out, 4–8 px for an entering detail | Follow the actual direction and distance for a connected marker |
| Swap one state for another in place | 100 ms out, 200 ms in, up to 4 px blur where text overlaps | Reserve the largest size so nothing around it shifts |
| Follow a gesture | Track input directly, settle in about 200 ms | Cancel or reverse from the current position |
| Replay a miniature | About 1.4 s total, offset related details by 50–90 ms | Spend time on the result, cut redundant beats |

Keep frequently used controls fast and predictable. For a playful product, put character in the meaningful detail, such as a bookmark folding into place. For a clinical or high-density interface favour precise, immediate state changes. Preserve typography, palette, spacing and depth. Take colours from semantic theme roles and verify contrast in supported themes. Motion should still read if the palette changes.

## Implement in the host

1. Build both resting states and the input semantics first. Keep essential content and actions available without hover or animation. Keep visible keyboard focus, logical focus order, adequate targets and an alternative to dragging. Convey outcomes with text, shape or position as well as colour. Announce important asynchronous results once through the platform's accessibility API.
2. Use existing platform controls and transitions first. Use a shared timeline only for coordinated parts, and a gesture or animation driver for continuous input. Reuse installed libraries. Avoid adding a runtime just for a flourish. See [implementation notes](references/implementation.md) for mapping to web, native, declarative and custom renderers.
3. Prefer transforms and opacity for visual motion. Reserve space for changing labels. Keep pointer samples, counters and frame updates out of application renders. Cancel obsolete work on reversal, removal or navigation.
4. Honour system and app reduced-motion settings, including changes while running. Disable decorative sequences, parallax, travel, bounce and stagger. Show the correct state immediately, retain text feedback and keep direct manipulation usable. Never rely on a completion callback to expose content.
5. For more decisions and worked examples, see [component patterns](references/components.md). The [offline demo](assets/demo.html), [print order example](assets/examples/order.html), [optional CSS](assets/micro-interactions.css) and [helpers](assets/micro-interactions.js) illustrate these principles. Their styling and technology are optional.

## Verify before handing off

- Try the primary task normally, then rapidly repeat, reverse or cancel it mid-transition. Verify the final UI matches the latest real state. Check slow, failed and successful outcomes where applicable.
- Try keyboard, pointer and touch where supported. Check disabled controls, focus after dismissal, narrow layouts, theme changes and reduced motion. No moving targets, clipped focus, layout jumps or repeated announcements.
- Watch a preview at rest, mid-run, after it settles and on replay. Confirm that unrelated instances stay still. Remove any effect that makes the task harder on the tenth use.
- Run the project's relevant checks. Briefly describe consequential interaction choices and any behaviour you couldn't verify.
