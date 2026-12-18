# Palettes

Each palette lists its colours from sky to foreground, with an accent. These are starting points: shift the hue to suit the brief, and keep the order of values. `palette.mjs ramp` fills in planes between two anchors, and `palette.mjs shades` builds a tonal scale from one hue.

## Time of day

| Mood | Sky stops (top → horizon) | Planes (far → near) | Light / accent |
| --- | --- | --- | --- |
| Golden hour | `#343957` `#eba27a` `#ffdfaa` | `#cc7767` `#925264` `#63445b` `#39314c` `#11172a` | sun `#fff7c4`, rim `#ffce82` |
| Coral dusk | `#87b5ba` `#f8e2ac` `#f1b084` | `#7c9c96` `#476e71` `#254854` `#102e3b` | sun `#ee5932`, sail `#f37e44` |
| Blue hour | `#1d2b53` `#4a5f8f` `#c49bb0` | `#7a7fa8` `#4f5683` `#2f3560` `#161a38` | windows `#ffd58a` |
| Clear night | `#05060f` `#0d1430` `#1c1840` | `#2b2f55` `#1a1d3d` `#0d0f24` | moon `#fff6e3`, stars `#eef0ff` |
| Misty morning | `#c9d6d3` `#e9ebe0` `#f4e8d2` | `#a9bcb9` `#839e9c` `#5d7e7e` `#2f4b4f` `#1b2d33` | sun `#fffdf7` |
| Noon, high summer | `#5aa7e0` `#a9d8f2` `#e8f6fb` | `#9cc7b4` `#5f9f7f` `#2f6b4f` `#163a2a` | flowers `#f2c14e` |
| Overcast rain | `#394772` `#839ac0` `#f3bbaa` | `#5a628b` `#313c66` `#19233f` | rain `#c1dff2` |
| Winter | `#9fb6cc` `#dfe8ef` `#f7f4ee` | `#c3d0db` `#8ea3b6` `#5b7088` `#2c3a4c` | low sun `#ffd7a8` |
| Desert | `#e9b38a` `#f6d7a7` `#fbeacc` | `#d99a6c` `#b86f4b` `#8a4a35` `#4d2a24` | sun `#fff1d0` |

## Stylised

| Look | Colours | Use |
| --- | --- | --- |
| Synthwave | bg `#0b0420` `#2c0f4f` `#8a2a7a` `#ff7a8a`; neon `#ff4fd8`; sun `#ffe66b` `#ff9a4a` `#ff3d8b`; hills `#5a2a7a` `#2b1446` | Retro posters and covers |
| Vaporwave | `#ff71ce` `#01cdfe` `#05ffa1` `#b967ff` `#fffb96` | Pastel neon on dark or white |
| Bauhaus | paper `#efe6d2`; red `#d6452f`; navy `#1f2f4a`; ochre `#e5a836`; teal `#2f7f7a`; ink `#191919` | Geometric posters |
| Risograph | paper `#f4efe4`; pink `#ff48b0`; blue `#0078bf`; yellow `#ffe800`; teal `#00a95c` | Two or three inks; overlap with `blend: "multiply"` |
| Mid-century | `#f2e6c9` `#e07a3f` `#2f6f73` `#e8b33e` `#3b2f2f` | Warm illustrative prints |
| Nordic minimal | `#f3f1ec` `#d9d4c7` `#9aa5a1` `#4d5b5e` `#1f2a2d` | Calm, low-saturation art |
| Ukiyo-e inspired | sky `#e8dcc0`; indigo `#2a3f5f` `#4d6d8f`; vermilion `#c8452c`; ink `#1d1d1b` | Woodblock-style flat planes, with wave and cloud patterns |
| Cosmic | `#05060f` `#1c1840` `#5b3a8c` `#c2508a` `#ffb48a` `#f3d7b0` | Nebula and planets |

## Pixel-art palettes (for `palette`)

| Name | Colours |
| --- | --- |
| Dusk 12 | `#1a1c2c` `#5d275d` `#b13e53` `#ef7d57` `#ffcd75` `#a7f070` `#38b764` `#257179` `#29366f` `#3b5dc9` `#41a6f6` `#73eff7` |
| Game Boy 4 | `#0f380f` `#306230` `#8bac0f` `#9bbc0f` |
| Night 8 | `#0b0d1f` `#1d2340` `#36406b` `#5c6aa3` `#9aa8d6` `#e8d9b0` `#f2b45a` `#c2563a` |
| Forest 8 | `#10141f` `#1f3a2f` `#355e3b` `#5f8f4e` `#a3c46c` `#e8e3a3` `#c97c4e` `#6b3e3a` |

Include every colour the image needs, including the darkest dark and the brightest light, or the quantiser will substitute a neighbour. Use `dither` 0.4–0.7 for smooth skies and 0 for hard cel shading.

## Rules of thumb

- **One dominant hue family, one accent.** About 60% dominant, 30% supporting, 10% accent. The accent goes on the focal point.
- **Warm light, cool shadow** (or the reverse at night). Shadows and far planes lean blue or violet; lit areas lean yellow or orange.
- **Desaturate with distance.** Far planes drift toward the sky colour (use `ramp`). Near planes get the deepest saturation and value.
- **Avoid pure black and white** except at a single point of emphasis. Use near-black navy, plum or green-black, and cream or warm white.
- **Gradients:** two or three stops close in hue read as light. Distant hues read as graphic. For distant hues, set `"interpolate": "oklab"` to avoid a grey middle.
- **Checking colours:** `palette.mjs contrast` gives the separation of two colours, and `palette.mjs extract ref.png` pulls a palette from an image you are matching.
