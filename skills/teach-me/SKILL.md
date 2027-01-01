---
name: teach-me
description: Teach a topic in plain, connected English as a clean HTML page that can be saved as PDF, with diagrams where they help. Use when someone says teach me, explain, help me understand, what is, or how does something work and wants a lesson, article, notes or a page to read, on any subject, technical or not. Also use when they say an explanation was hard to follow, too short, too long or sounded like AI. For a picture alone, use concept-visualiser if it is available.
---

# Teach Me

Write a lesson that a person can read once, from top to bottom, and understand. The result is one HTML file with a title, the content and a Save as PDF button. The script needs Node.js 18+ and nothing else; making a PDF directly also uses a Chrome, Chromium or Edge that is already installed.

## Three rules

1. **Explain, do not perform.** Say what happens and why, in full sentences joined by words like "because", "so" and "but". No idioms, no slogans, no drama. Use an analogy only when the direct explanation is not enough.
2. **Never use an idea before you explain it.** Start from something the reader already knows and add one new idea at a time.
3. **Be right.** A clear lesson about something false does harm. Check what you are unsure of, and run code before you print it.

## Workflow

Replace SKILL_DIR with the folder containing this file. Quote paths that contain spaces.

### 1. Settle the depth

| Depth | The reader wants | Usual length | Practical steps |
| --- | --- | --- | --- |
| **Basic idea** | To know what it is and why it exists, quickly | 300 to 600 words | No |
| **Proper understanding** | To know how it works, when to use it and where it fails | 800 to 2,000 words | Yes, if the topic is technical |
| **Full detail** | To build with it, be examined on it or make decisions about it | 2,500 words or more | Yes, if the topic is technical |

Infer the depth from what they said. "Quickly", "what is" and "in simple words" mean the basic idea. "How does it work", "why" and "difference between" mean a proper understanding. "In depth", "everything", "interview" and "I am building" mean full detail. What they already told you about their work and knowledge counts too.

If nothing points to a depth, as in "teach me Kubernetes", ask one question in plain words and wait:

> How deep should I go: the basic idea in a few minutes, a proper understanding of how it works, or full detail with practice?

Ask nothing else. If you cannot ask, choose a proper understanding and say so at the end. Length follows the topic: stop when it is explained, even if that is early.

### 2. Get the facts

For anything that changes, such as versions, prices, laws and library features, check a current official source if you can. If the topic is the user's own project, read the real files and teach what is there. Run every command and program you will print, and copy real output. If you could not check something, tell the user in your reply.

### 3. Plan

Answer these for yourself before writing. Do not put the plan in the lesson.

- What has the reader already seen or used that this topic explains?
- What should they be able to explain to someone else afterwards?
- What must be understood before what? That order gives the sections.
- What do people usually get wrong? Explain that part with the most care.

Then read [writing](references/writing.md). It is the main part of this skill: how the sentences should sound, how to shape different kinds of topic, and when a diagram helps.

### 4. Write

Write the title and content only, as an HTML fragment that starts with `<h1>`. Keep this draft in a temporary folder. [The page](references/page.md) lists the elements and the classes for diagrams. See [inflation](assets/examples/inflation.html) for a basic lesson and [Server-Sent Events](assets/examples/server-sent-events.html) for a deeper one with practice. Match their voice, not their outline.

Add no author, date, reading time, tags, table of contents, header, footer or closing remarks to the reader. Write in the language the user wants, and pass its code with `--lang`.

### 5. Build

```sh
node "SKILL_DIR/scripts/build.mjs" draft.html server-sent-events.html
```

Name the page after the topic and save it where the user asked, or in their notes folder, or in the current folder. Add a second name ending in `.pdf` if they asked for a PDF. Use `--force` only to replace your own page.

Errors stop the build. Treat each warning as a sentence that may be hard to read: rewrite it, or keep it because it is right there. Do not rewrite a clear sentence only to silence the script. It knows English phrases only and cannot tell whether an explanation is clear, so then read the lesson yourself as someone new to the topic and fix every place where you would have to stop and read again.

If the lesson has a diagram, look at the page or its PDF before you deliver it. If you cannot, say so.

### 6. Deliver

Give the path and one sentence on what the lesson covers, plus anything you could not check. Do not repeat the lesson in the chat. Offer to go deeper only if there is a clear next step.

To change a lesson later, edit the content inside `<main id="lesson">` in the finished page and build that file again onto itself with `--force`.
