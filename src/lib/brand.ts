/**
 * Palette values for places that can't read CSS variables: the generated share
 * image, the touch icon and the browser theme colour. tokens.css stays the
 * source of truth — tests/unit/seo.test.ts fails if these drift from it.
 */
export const brand = {
  ink: "#0f0a1a",
  "ink-2": "#1b1330",
  paper: "#f4f0fb",
  blueprint: "#6b3df5",
  signal: "#a97bff",
  done: "#2fd08a",
  "muted-on-ink": "#aea6c2",
} as const;
