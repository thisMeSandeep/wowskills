# State transitions

Six reusable ways to get from one state to the next. Choose by what changed, then check the "stay still" column. The recipes are ready for the web in [micro-interactions.css](../assets/micro-interactions.css) and [micro-interactions.js](../assets/micro-interactions.js). [The print order example](../assets/examples/order.html) uses all of them in one task.

## Choose by what changed

| What changed | Transition | What it tells the person | Stay still when |
|---|---|---|---|
| One control moves through idle, pending, success or error | **Status swap** in a fixed-width control | My action registered, and this is how it went | The result is instant and already visible elsewhere |
| A number the person is stepping | **Digit change**, only on the characters that differ | Which way it went and by how much | Live data, typed input, prices, totals and anything they did not adjust directly |
| Which of several sibling views is showing | **Travelling marker, content swap and height change** together | Same place, different content | The views are separate pages, or the change is a filter on a dense table |
| A result that has no visible home, or that can be undone | **Toast stack** | It happened, and here is the way back | The changed object is on screen and can show the result itself |
| A placeholder becomes real content | **Skeleton resolve** | This is the thing you were waiting for | Loading usually takes under about 200 ms, or a refresh already has content to show |
| A count attached to an icon appears or clears | **Badge growth** from that icon | The count belongs to this | The count only changes value. Replace the text |
| An item joins or leaves a list | **Reflow** | Nothing else changed, the gap just closed | The list is long, virtualised or refreshed by the server |

If two rows fit one event, use the one closest to the person's pointer or focus. Removing a list item may use a reflow and an Undo toast because they answer different questions. Do not add a third.

## What they share

- **Commit first, draw second.** Set the final state, value and accessibility attributes straight away. Motion is an overlay. An interrupted run must still end in the right place.
- **Leave faster than you arrive.** About 100 ms out and 200 ms in. The old state is no longer useful, so clear it quickly.
- **Use blur to hide an overlap, not as decoration.** When two pieces of text cross in the same spot, 3–4 px of blur stops both being half-readable. If nothing overlaps, use opacity alone. Never blur large areas, or text someone is reading or typing.
- **Move the smallest part.** One digit, not the number. One marker, not the tab bar.
- **Decelerate without a bounce.** Overshoot makes frequent actions feel slow.
- **Give direction a meaning.** Up is more, down is less. A toast comes from the edge where it lives. A badge comes out of its icon.
- **With reduced motion**, change state at once. Keep every label, outcome and Undo.

## Recipes

### Status swap

Stack every state in one grid cell so the widest reserves the space. Keep words in every state, because a lone spinner or tick has no name.

```html
<button class="mi-button" type="submit">
  <span class="mi-swap">
    <span data-when="idle" data-active>Place order</span>
    <span data-when="pending"><i class="mi-spinner" aria-hidden="true"></i>Placing order</span>
    <span data-when="done"><svg aria-hidden="true">…</svg>Order placed</span>
  </span>
</button>
<p role="status"></p>
```

Call `show(swap, 'pending')`, or put `data-active` on the current state from your framework. Show success only after the operation confirms it. On failure return to an actionable label and explain the problem beside the control. While pending, use `aria-disabled` and ignore repeat activation, since `disabled` drops keyboard focus.

### Digit change

```html
<output><span class="mi-digits" aria-hidden="true">9</span><span class="visually-hidden">9 copies</span></output>
```

Call `digits(element, 10, 1)` and pass `-1` when the value falls. The layered characters are hidden from assistive technology, so update the text alternative at the same time. A new press interrupts the last run and starts from its value. Tabular figures stop the neighbours shifting.

### Travelling marker, content swap and height change

Use a `role="tablist"` with `.mi-tabs`, a `.mi-marker` as its first child and sibling panels in `.mi-panels`. `tabs(list, panels)` adds arrow keys, measures the marker and runs all three parts on one clock. The height must travel with the content. If it snaps, the page below jumps or the outgoing panel is cut off. Use a radio group for a setting and tabs for views.

### Toast stack

Append the newest item last, so that it sits in front, and let two older ones peek out behind it. Hover or keyboard focus fans out the stack. `stack(list)` returns `add(item)` and `remove(item, fallback)`. The fallback receives focus when the last focused toast leaves.

Announce the message once in a separate `role="status"` element. A toast with an action stays until it is used, dismissed or no longer valid. Remove a plain confirmation after about 5 seconds, and pause that timer during hover, focus or a hidden tab. Never put an error that needs fixing only in a toast.

### Skeleton resolve

Place the skeleton and content in an `.mi-swap` and match their size. Show the skeleton only after about 200 ms of waiting. Mark the region `aria-busy="true"`, hide the skeleton from assistive technology and replace it in one step when the data is ready. Do not reveal rows one by one. If loading fails, replace the skeleton with a message and a retry.

### Badge and reflow

Set `data-count="0"` on `.mi-badge` to tuck it into its icon and put the count in the control's accessible name. For lists, `reflow(list, () => item.remove())` commits the change, then lets neighbours travel from their old positions. Move focus to the next sensible control before the removed one disappears.

## Outside the web

Keep the decision and timings, and use the platform's own tools. SwiftUI has `contentTransition(.numericText())`, `matchedGeometryEffect` and `symbolEffect`. Compose has `AnimatedContent`, `animateContentSize` and `animateItem`. In React, Motion's `AnimatePresence` and `layout` cover the same ground if the project already includes it. Check the version the project uses before relying on any of these.
