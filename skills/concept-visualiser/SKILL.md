---
name: concept-visualiser
description: Explain a concept with a picture. Draws clear diagrams, sequence charts and step-by-step frames as SVG, PNG or an HTML page with an endless canvas to pan and zoom. Use when someone asks to visualise, draw, diagram, sketch or show how something works, such as a system design, CI/CD pipeline, login flow, protocol, algorithm, data structure, process or decision. Also use when an explanation would be easier to see than to read. To map a real repository's code, use codebase-visualiser if it is available.
---

# Concept Visualiser

When someone says "show me the flow of CI/CD", give them a picture, not paragraphs. You decide what the picture says. The script checks it, places everything, routes the arrows and draws it. It needs Node.js 18+ and nothing else; PNG also uses a Chrome, Chromium or Edge that is already installed.

## Three rules

1. **One picture, one idea.** Leave out true things that do not serve it. A subject with several ideas gets several pictures on one `board`.
2. **Be right.** A clear picture of something false does harm. Check what you are unsure of, and put assumptions in `note`.
3. **Look before you deliver.** Never hand over a picture you have not seen, unless you say so.

## Workflow

Replace SKILL_DIR with the folder containing this file.

### 1. Write the takeaway

Finish this sentence: "After seeing this, the reader understands that ___." It becomes `takeaway`, printed under the title. "How CI/CD works" is a topic. "Only a change that passes every gate reaches users" is a takeaway.

Do not ask which kind of picture they want; choose. Ask only if the request could mean clearly different things. If it is about their own project ("our pipeline"), read the real files first and draw what is there, not what is typical.

### 2. Choose the picture

| The idea is about | `type` | Examples |
| --- | --- | --- |
| Parts and what flows between them, stages, branches | `diagram` | System design, CI/CD, a decision, an org process |
| Who says what to whom, in order | `sequence` | OAuth, TCP handshake, a payment |
| Something changing over time | `frames` | Sorting, hash map resize, a sliding window |
| A subject with several ideas, or "explain everything about" | `board` | Kubernetes, a whole system design, how a browser loads a page |

If two fit, prefer the one that shows what people usually get wrong. [Choosing and composing](references/composing.md) covers harder cases, including comparisons and layers.

### 3. Write the JSON

Follow [the format](references/format.md), starting from the closest example in [assets/examples](assets/examples). You never give coordinates. The HTML page is an endless canvas, so there is no limit on size: draw as much as the subject needs. In one picture, 5 to 9 parts read at a glance. Go past that when the reader needs the detail, and use `groups` and `steps` so the page can zoom to each area. Add `steps` to a diagram when there is an order to walk through; sequences and frames get theirs automatically.

### 4. Draw

```sh
node "SKILL_DIR/scripts/draw.mjs" picture.json picture.svg picture.html picture.png
```

Errors stop the drawing. Fix warnings by simplifying the picture, not by shortening words until they mean nothing. Limits on the number of parts apply only to images; they are not reported when you write an `.html`. Add `--force` to redraw, `--dark` for a dark image and `--picture=N` to draw one picture of a board. The page follows the reader's light or dark setting by itself. Do not restyle the output; if a picture looks wrong, change what is in it.

### 5. Look

Open the PNG, or the page in a browser tool, and check. `page.html#3` opens at step 3. For a board or a large picture, look at it whole and then up close: draw each picture of a board to PNG with `--picture=N`.

- Is the takeaway visible in the picture, without the title?
- Do your eyes know where to start and where to go next?
- Can you follow every arrow, and read every label?
- Is anything there only because you knew it? Remove it.

Fix the JSON and redraw. One or two rounds are usually enough.

### 6. Show it

Show the image in the conversation if you can. Otherwise give the path to the HTML page first, then the image. Add two or three sentences at most: the takeaway and any assumption that matters. Do not describe the picture again in words. Keep the JSON so it can be changed later.

Save to the folder the user is working in, or where they asked. Name files after the concept, such as `ci-cd.svg`.
