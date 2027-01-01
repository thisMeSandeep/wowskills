# Micro-interactions

Give an agent a UI task in ordinary language. The skill helps it decide what should respond, how much movement helps and when to leave the interface alone. It works alongside any visual style, on the web, on mobile or in a desktop app.

> Build a list of saved places. Let me remove a place and undo the removal.

A useful response might keep the surrounding rows easy to follow, offer Undo near the list and return focus to the restored place. There is no need to specify a hover effect or an animation library.

## Try the examples

Open [the offline demo](assets/demo.html) in a browser. Hover over either waveform, tab to its button or tap Replay. Each sample shows what its feature does, then resets. Switch from Mono to Stereo below it. That selection persists while you work. Turn on **Reduce motion** to compare the same outcomes instantly.

- [Photo upload](assets/examples/showcase.html) follows one file from drop to upload to confirmation. The upload is simulated.
- [Print order](assets/examples/order.html) puts the state transitions to work: a stepper, tabs, removal with Undo, loading content and an order button that can succeed or fail. The order is simulated.
- [Voice editor](assets/examples/studio.html) demonstrates trimming and levelling inside two illustrations. These are visual previews with no sound.
- [Episode settings](assets/examples/settings.html) shows a choice, a toggle, clipboard feedback and a disclosure. It handles clipboard access being unavailable.

The examples use plain HTML, CSS and JavaScript for offline viewing. The [skill](SKILL.md), [component decisions](references/components.md), [state transitions](references/transitions.md) and [implementation notes](references/implementation.md) also apply to other platforms. Web projects can reuse [micro-interactions.css](assets/micro-interactions.css) and [micro-interactions.js](assets/micro-interactions.js) independently of the example theme.

## Install

From the repository root, run the following command or copy this folder to your agent's skills directory.

```bash
npx skills add . --skill micro-interactions
```

Once published, install from the [peacedesigns collection](../../README.md).

```bash
npx skills add thisMeSandeep/peacedesigns --skill micro-interactions
```

Agents that automatically match skills to tasks can use this one without a motion request. To make that behaviour explicit across a project, add a line to the project instructions your agent reads.

> When building or changing interactive UI, use micro-interactions to decide where feedback or motion helps. Keep the existing design system.
