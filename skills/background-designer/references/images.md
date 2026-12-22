# Images

## Should it be an image?

Use one when it shows something true or specific: the real place, the real product in use, or a scene drawn for this story. If the best description you can find is "abstract blue technology", use a wash.

Order of preference: the user's own photo, a picture made for this page, a licensed photo, then no image. Use only pictures you have the right to use, keep the source and licence, and never hotlink. If a picture is needed and you have no way to get one, build the best version without it and tell the user exactly what picture to supply: subject, crop, size and where it must be empty.

## Choosing or cropping

- **Empty where the text goes.** Look for sky, wall, water, fog or a plain table. A third to a half of the frame should be nearly one tone.
- **Low contrast overall, one point of interest,** away from the text.
- **Light from one side,** matching the direction of light in the interface.
- **It survives two crops:** wide for desktop and tall for phones. If it does not, use two pictures.

## Asking an image tool for one

Say where the emptiness is first; models fill space unless told not to. Describe a picture, not a "background".

> Wide 16:9 illustration. The left half is empty, smooth cream paper. On the right, a large soft orange sun with a pale halo that breaks into fine sprayed dots. Low blue-green hills along the bottom fifth, paler with distance. One tiny walking figure on the far left hill. Gentle risograph grain in the fades only. No text, no logos, no border.

Fill in this order: format, empty area, main subject and its position, ground, one small detail, texture, light, exclusions. Name the colours from the palette. Ask for the front layer of a stage separately, on a transparent or plain background.

Then check the result closely: warped shapes, false text, a texture that repeats, and an "empty" area that is not. Say that the picture is generated if it could be mistaken for a photo of something real.

## Putting text on it

Try these in order and stop at the first that passes `check.mjs`:

1. Move the text or the crop.
2. Calm the picture itself: lower its contrast, or extend the plain area.
3. Add a scrim: a gradient of the picture's own dark or light tone, only on the text side.
4. Put the text on a solid panel.

```css
.photo { background: linear-gradient(90deg, rgb(12 24 38 / .72), rgb(12 24 38 / 0) 62%), url(hero.avif) 70% 50% / cover #2A4258; color: #fff; }
```

A dark sheet over the whole picture is the last resort. It wastes the image.

## Delivering it

```html
<div class="hero">
  <picture>
    <source media="(max-width: 760px)" srcset="hero-tall.avif" type="image/avif">
    <source srcset="hero.avif" type="image/avif">
    <img src="hero.jpg" alt="" width="2400" height="1350" fetchpriority="high">
  </picture>
  …
</div>
```

```css
.hero { position: relative; isolation: isolate; background: #BFD6E6; }   /* the picture's average colour while it loads; check.mjs prints it as `average` */
.hero picture { position: absolute; inset: 0; z-index: -1; }
.hero img { width: 100%; height: 100%; object-fit: cover; object-position: 70% 50%; }
```

- 2400px wide covers large screens; 900px wide is enough for the tall crop. Prefer AVIF or WebP, with JPEG behind it.
- Do not use `loading="lazy"` on the first screen. It delays the most visible thing.
- Set `object-position` to the subject, then check it at several widths.
- If the picture carries meaning, such as the actual hotel, write a real `alt`. Otherwise leave it empty.
