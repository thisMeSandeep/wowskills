/* ==========================================================================
   Quiet UI — Tailwind CSS v3 plugin
   1. Load the tokens and component classes once, first in your global CSS:
        @import "./quiet-ui.css";          (needs postcss-import, which Next.js has)
        @tailwind base; @tailwind components; @tailwind utilities;
      or link quiet-ui.css with a <link> before the Tailwind build.
   2. tailwind.config.js:
        module.exports = {
          darkMode: ["class"],
          content: [...],
          plugins: [require("./tailwind-v3-plugin.js")],
        };
   Class names match the v4 preset (tailwind-v4.css). One difference: v3 can't
   apply opacity modifiers (bg-q-accent/10) to CSS-variable colours. Use the
   tint colours instead (bg-q-tint-accent, bg-q-tint-success, …).
   ========================================================================== */
const plugin = require("tailwindcss/plugin");

const v = (name) => `var(--q-${name})`;
const colorNames = [
  "bg", "surface", "sunken", "raised", "fill", "fill-2", "line", "line-2",
  "text", "text-2", "text-3", "text-4",
  "primary", "primary-hover", "on-primary",
  "accent", "accent-hover", "on-accent", "accent-ink",
  "success", "success-ink", "warning", "warning-ink", "danger", "danger-ink",
  "tint-accent", "tint-success", "tint-warning", "tint-danger", "tint-violet",
  "c1", "c2", "c3", "c4", "c5", "c6", "grid",
];

module.exports = plugin(
  ({ addUtilities }) =>
    addUtilities({
      ".q-hairline": { boxShadow: "inset 0 0 0 1px var(--q-line)" },
      ".q-ring": { boxShadow: "var(--q-ring)" },
    }),
  {
    theme: {
      extend: {
        colors: { q: Object.fromEntries(colorNames.map((n) => [n, v(n)])) },
        borderRadius: {
          "q-xs": v("r-xs"),
          "q-sm": v("r-sm"),
          "q-md": v("r-md"),
          "q-lg": v("r-lg"),
          "q-xl": v("r-xl"),
          "q-2xl": v("r-2xl"),
          "q-inset": "calc(var(--q-r-xl) - var(--q-frame-pad))",
        },
        boxShadow: {
          "q-xs": v("sh-xs"),
          "q-sm": v("sh-sm"),
          "q-md": v("sh-md"),
          "q-lg": v("sh-lg"),
          "q-ambient": v("sh-ambient"),
          "q-primary": v("sh-primary"),
        },
        fontFamily: { q: [v("font")], "q-mono": [v("font-mono")] },
        transitionTimingFunction: { q: v("ease"), "q-out": v("ease-out") },
      },
    },
  }
);
