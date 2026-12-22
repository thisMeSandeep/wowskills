# Colour

## How far apart

Backgrounds look rich because of small differences, not many colours. The soft folds that inspired this skill stay within about 7 points of OKLCH lightness from their darkest to their lightest part.

| Purpose | Lightness range inside one background | Colourfulness (OKLCH chroma) |
| --- | --- | --- |
| Neighbouring plain sections or a card on a page | 2–4 points | 0 to 0.01 |
| Wash or folds behind text | 5–12 points | 0.03 to 0.08 when light |
| Strong hero colour with white text | 10–15 points, all of it dark enough for white | 0.12 to 0.22 |
| Scene | Wide, but the text area stays within 2 points | One warm and one cool family |

- **One hue, or neighbours.** Hues within about 40 degrees blend cleanly. Opposites pass through grey: put a pale tone between them, or keep them in separate shapes.
- **Blend in OKLab.** Write `linear-gradient(160deg in oklab, …)`, with a plain `linear-gradient` declared before it for older browsers.
- **Tint the neutrals or leave them alone.** Cream (`#FFF7F0`) feels printed and warm, pure white feels clinical, cool grey feels like software. Choose one for the page.
- **Text belongs to the background.** On a coloured wash, use a very dark tone of the same hue instead of black. Grey text on colour looks dirty.

## Ready palettes

Use 50 to 200 for washes, 200 to 400 for folds and shapes, and 700 to 900 for strong heroes. `ink` is for text on the light tones.

| | Sage | Baby blue | Lavender | Mint | Rose |
| --- | --- | --- | --- | --- | --- |
| 50 | `#F4FBF2` | `#EEF6FF` | `#F6F3FF` | `#E6FFF1` | `#FEF2F6` |
| 100 | `#E7F4E1` | `#DBEAFE` | `#EDE6FF` | `#CFFEE0` | `#FDE1EC` |
| 200 | `#D2EAC9` | `#BFDBFE` | `#E0D4FF` | `#B6F7D4` | `#FCCADC` |
| 300 | `#A8CBA0` | `#93C5FD` | `#D8C8FF` | `#98F5C0` | `#F9A8C4` |
| 400 | `#86B97D` | `#60A5FA` | `#C7B4FA` | `#86EFAC` | `#F482A9` |
| 500 | `#6AA565` | `#3B82F6` | `#B496F5` | `#4DE880` | `#EC5E94` |
| 600 | `#52924F` | `#2563EB` | `#9F7BEF` | `#22C55E` | `#DC3D7C` |
| 700 | `#3F7A3D` | `#1D4ED8` | `#875FE6` | `#16A34A` | `#C92866` |
| 800 | `#30612F` | `#1E40AF` | `#6D43DE` | `#15803D` | `#A91F54` |
| 900 | `#214B21` | `#172554` | `#5327CC` | `#14532A` | `#86193F` |
| ink | `#12331A` | `#0B1B4D` | `#2A1065` | `#0E3320` | `#5C0A2B` |
| Lightest step for white text | 700 | 600 | 800 | 800 | 700 |
| Feels | Natural, steady | Open, trustworthy | Restful, dreamy | Fresh, light | Warm, tender |

The same step number is not equally dark in every palette. White text passes on blue 600 but fails on mint 700, so check each pair and never assume one from another. Numbers printed on a palette picture may be wrong too: recalculate them from the hex values.

For any other colour, run `palette.mjs ramp`. It keeps the colour exactly as given and builds the rest around it.

## Text on the background

- Body text needs 4.5:1 and large text (24px and up, or 19px bold) needs 3:1, against the **worst** spot behind it, not the average.
- Middle tones, around 400 to 600, are hard for both dark and light text. Use them for shapes, not behind words.
- If a photo or scene cannot be calm enough, put the text on a solid panel. Do not use a text shadow to rescue it.

## Dark mode

Do not invert a light background. Rebuild it:

- Start from a near-black with a trace of the hue, at 14 to 20% lightness.
- Halve the lightness range and lower the chroma. Glows that look gentle on white look neon on black.
- Swap light and shadow logic: on dark, depth comes from areas that are slightly lighter.
- Use a separate image for photos and scenes, such as the same place at dusk. Dimming a daylight picture looks broken.
