# The page

Write a fragment that starts with one `<h1>`. The script adds the design, light and dark colours, print layout, a light and dark switch and the Save as PDF button. The page starts in the system setting and remembers the reader's choice. The design is quiet: surfaces are neutral, and blue appears only where you mark something as the part to notice. So use `key`, `accent`, `dot` and `<mark>` sparingly, because marking everything marks nothing. Do not write `<style>`, `<script>`, `style=""`, `<header>` or `<footer>`.

## Elements

| Use | Write |
| --- | --- |
| Sections | `<h2>`, and `<h3>` only in long lessons |
| Text | `<p>`, `<strong>` for a term where it is explained, `<em>` rarely |
| Lists | `<ul>`, and `<ol>` for steps |
| Code in a sentence | `<code>` |
| Code block | `<pre><code>`, with `<` written as `&lt;` and `&` as `&amp;`. Put `<mark>` around the part that carries the idea. Keep lines under 84 characters |
| Table | `<table>` with `<thead>` and `<tbody>`. Add `class="num"` to cells with numbers |
| A warning the reader needs, shown on an amber tint | `<div class="note"><p>...</p></div>`, at most one or two in a lesson |
| Picture | `<figure>` with an `<svg>` or `<img>`, then `<figcaption>`. The script puts the picture in a frame with the caption below it. Local image files are placed inside the page |
| Mathematics | `<sup>`, `<sub>`, `<var>` and symbols such as × ÷ √ ∑ ≤, or MathML inside `<math>` |

Close every tag you open.

## Diagrams

Draw them as inline SVG with `viewBox="0 0 680 H"`, where H is the height you need, and an `aria-label` that says what the picture shows. Use these classes instead of colours, so that the picture works in light, dark and print.

| Class | For |
| --- | --- |
| `box`, `key` | A shape, and the one shape that matters most |
| `area` | A dashed outline around a group |
| `arrow`, `line` | A path with and without an arrowhead. Add `dash` for a reply or an optional step, and `accent` for the path to notice |
| `dot` | A small filled mark |
| `strong`, `small` | Text that is a title, and text that labels an arrow |
| `mid`, `end` | Text centred on x, and text that ends at x |

```html
<figure>
<svg viewBox="0 0 680 90" role="img" aria-label="The app checks the cache first and then the database">
<rect class="box" x="0" y="24" width="130" height="42" rx="8"/><text class="mid" x="65" y="50">App</text>
<path class="arrow" d="M130 45H273"/><text class="small mid" x="202" y="36">1. check</text>
<rect class="key" x="275" y="24" width="130" height="42" rx="8"/><text class="mid" x="340" y="50">Cache</text>
<path class="arrow dash" d="M405 45H548"/><text class="small mid" x="477" y="36">2. if missing</text>
<rect class="box" x="550" y="24" width="130" height="42" rx="8"/><text class="mid" x="615" y="50">Database</text>
</svg>
<figcaption>The database is asked only when the cache does not have the answer.</figcaption>
</figure>
```

- Text is 14 units high and about 7.5 units wide per character. Leave 12 units on each side of a label inside a box.
- Centre a label in a box by placing its `y` 5 units below the middle of the box.
- End an arrow 2 units before the shape it points to, and put its label 7 units above the line.
- Keep to 7 parts or fewer, and make the reading order left to right or top to bottom.
- Colour cannot be the only difference between two things, because the page may be printed in grey.

The script reports labels that leave their box, overlap or run outside the picture. It estimates widths and cannot judge the arrows, so look at the result.

If concept-visualiser is installed and the picture is large, draw it there and include the SVG file with `<img>`.

## Printing

The button opens the browser's print window, where the reader chooses Save as PDF. Chrome and Edge leave out the date, title and address by themselves. In Safari and Firefox, the reader turns off "Headers and footers" in that window. Code wraps on paper, and code blocks, pictures and table rows stay on one page when they fit.
