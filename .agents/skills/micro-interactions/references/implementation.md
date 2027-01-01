# Translating behaviour into the project

Inspect the nearest working control. Reuse its input, focus, accessibility, motion and theming conventions. Keep product state, transient feedback and frame-by-frame drawing separate.

| Environment | A small state change | A coordinated or continuous response |
|---|---|---|
| HTML, server templates, web frameworks | Native controls and selectors such as `:checked`, `[open]` and `[aria-pressed=true]`. Transition the affected child only. | Keyframes from one root attribute, a Web Animations timeline or an existing library. Use component lifecycle hooks for cleanup. |
| SwiftUI / UIKit | Bind the selection to the model. Scope animation to the changed value or use the system control. | Drive position with gesture state or an interruptible property animator. Observe Reduce Motion. |
| Compose / Android Views | Derive the indicator from checked or selected state. Use built-in feedback or animate one target value. | Use a shared transition or gesture-driven offset. Respect system animation settings and cancel work when the view leaves. |
| Flutter / desktop toolkits | Start with native widget states or a built-in implicit transition. | Share a controller across intervals and dispose it with the owner. Read the host's accessibility preferences. |
| Canvas, games or custom renderers | Keep the logical state accessible through the host and draw the final frame directly. | Sample elapsed time on the rendering clock, clamp to the end and stop requesting frames at rest. Provide equivalent accessible controls. |

## A real operation

For a command such as copying an identifier, keep the control in place. A brief visual accent may clear while the copied value remains unchanged. For a saved setting, the selected state persists.

```text
on activation:
    if an identical non-repeatable command is pending, return
    cancel any old feedback reset
    associate this request with the current item and revision
    show pending and start the actual operation
on resolution:
    ignore if the owner, item or revision has changed
    clear pending
    if successful, show the confirmed outcome
    otherwise preserve the user's work and expose recovery
on disposal:
    invalidate callbacks, cancel local timers and release subscriptions
```

Update the semantic state immediately. Give short operations instant press feedback. Delay a separate busy indicator briefly if it would otherwise flash. Never invent percentages. For competing writes, use the project's ordering or concurrency mechanism. Ignoring an old response in the view alone cannot prevent a stale server write.

## A replayable illustration

Use a single controller per illustration. A run can be a timeline instance, a changing key or a root attribute. Derive each part from the same clock. For example, during a 1.4 s silence-removal sample, mark the interval in the first quarter, close the gap by halfway, hold until three quarters, then restore the resting composition. Define both endpoints explicitly.

- Treat entry, keyboard focus and explicit play as requests to the same controller. Deduplicate simultaneous requests. Use hover only for hover-capable pointers. A native replay button supports tap, Enter and Space. A focus ring must remain visible independently of playback.
- If touch entry is useful, observe visibility once per instance, stop observing after the first run and skip it for reduced motion. Avoid playing a whole grid together.
- Keep the sample's model immutable. End or cancel a run by clearing its visual override. On preference change or teardown, stop playback and clean up even if an animation-end event never fires.
- For reduced motion, keep the illustration complete. If replay is the only way to inspect the result, offer an instant before/after switch or a static explanation.

See [the web examples](../assets/specimens.js) for controller code. Their shared [motion CSS](../assets/micro-interactions.css) is scoped to opt-in elements. Translate it into existing tokens when the project already has a system.

## Interruption and performance

If position has meaning, start the next transition from the current drawn position. For reordering, match stable item IDs, capture old positions, commit the new layout, invert the displacement visually and animate it to zero. Skip this extra work for distant, virtualised or offscreen rows. Preserve keyboard focus on the moved item.

Read geometry together before writing styles. Use a platform animation value, compositor transform or a single frame callback for high-frequency samples. Avoid layout reads on every pointer event, broad transitions, full-screen filters and permanent layer promotion. Use logical directions for mirrored layouts. Verify the first, intermediate and last frames with long labels and enlarged text.
