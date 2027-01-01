# Writing

Write the way a patient colleague explains something at a desk: plain words, complete sentences, one thing leading to the next. Many readers use English as a second language. They can follow a hard idea in simple words, but an idiom stops them.

## Sentences

**Connect them.** An explanation lives in the words between the facts. Short separate sentences leave the reader to work out how the facts are related.

> Avoid: The server keeps the connection open. No new request. No polling. Messages just arrive.
>
> Write: The server keeps the connection open, so it can send a new message at any time and the browser does not need to ask again.

Most sentences should have 10 to 25 words. A short one is good when it states something important, but three in a row sound like an advertisement.

**Say the thing itself.** Replace a figure of speech with what actually happens.

| Avoid | Write |
| --- | --- |
| Under the hood, React walks the tree | React then goes through each component in order |
| This is where the magic happens | This step matches each request to the right user |
| Indexes don't come for free | Each index takes disk space and makes writes slower |
| It boils down to trust | The result depends on whether the two banks trust each other |
| Caching shines here | Caching helps here because the same page is requested many times |

**State what is true.** "It is not just a cache, it is a contract" makes the reader remove a wrong idea they never had. Write what it is. Correct a wrong idea only when people really hold it, and then say why they do.

**Leave out the performance.** No announcing ("here is the interesting part"), no praise for the topic ("elegant", "powerful"), no teasing questions, no sentence whose only job is to sound final. Ask a question only when the reader would really ask it at that point, and answer it at once.

**Use few dashes.** A dash often hides a missing "because", "which" or "so". Write that word.

**Use one name for one thing.** If it is a "request" in one paragraph, do not call it a "call" in the next. Repeating a word is clearer than changing it.

## New words

Explain a term in the same sentence or the next one, where it first appears, and then use it freely. Write the full name once: "Server-Sent Events (SSE)". Keep the real technical terms, because the reader will meet them elsewhere. If a term is needed only once, describe the thing and skip the term.

## Examples and analogies

Prefer a real example with real numbers. "If 50 people ask for the page in one minute, the database runs the same query 50 times" teaches more than "like a busy restaurant".

Use an analogy only when the thing cannot be seen or tried and the direct explanation is still hard. Give the direct explanation first, use one analogy for a few sentences, say where it stops being true, and do not return to it later.

## Opening

Start with something the reader has already seen or done, then name what explains it. This may be conversational: "You must have seen a score change on its own." Two or three sentences are enough. Do not describe the lesson or promise what it will do. For a longer lesson, one sentence on why the first section comes first is useful.

## Shape

The topic decides the sections. These are starting points, not templates.

| The topic is | An order that usually works |
| --- | --- |
| A tool or technique | The problem before it existed, how it works, try it, compared with the alternative, where it does not fit |
| Several related methods | The one question that separates them, then each method as a fix for a limit of the previous one, then a table |
| A process | The whole path in one paragraph, then each step and why it is needed, then what happens when a step fails |
| A theory or law | What people observed, the explanation, one worked example, where it stops applying |
| History or society | The situation before, what changed and why, what followed, where experts disagree |
| Mathematics | A small case worked by hand, the pattern in it, the general rule, one more case to check it |
| A skill | What good looks like, the few things that matter most, practice from easy to hard, common mistakes |

Headings should say what the section answers: "Why prices rise", not "Deep dive" or "Key concepts". Use paragraphs for reasons. Use a list only for items that are separate from each other, and a table only to compare the same points across several things.

At the end of a longer lesson, state the main idea again in two or three sentences, with how to use it. A basic lesson usually does not need this.

## Practical steps

Include them for a technical topic at the two deeper levels. Use the smallest example that shows the idea, with as few installs as possible. Say what to run, what the reader will see, and what that shows. A step that proves nothing should be removed. After the code, explain the lines that carry the idea and leave the rest.

## Diagrams

Draw one when the reader would otherwise have to hold several things in mind: an order of messages, parts that connect, something that changes over time, or quantities to compare. Do not draw what one sentence already says, and do not add a diagram as decoration. Many lessons need none, and most need one or two. Put it right after the paragraph that introduces it, and write a caption that says what to notice.

## Before you build

Read the lesson once as the reader and ask:

- Is every term explained before it is used?
- Does each paragraph follow from the one before it?
- Could any sentence be removed without losing a fact or a reason? Remove it.
- Would you say this sentence aloud to a colleague? If not, rewrite it.
