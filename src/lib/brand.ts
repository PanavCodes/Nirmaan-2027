/**
 * Palette values for places that can't read CSS variables: the generated share
 * image, the touch icon and the browser theme colour. tokens.css stays the
 * source of truth — tests/unit/seo.test.ts fails if these drift from it.
 */
export const brand = {
  ink: "#0b0d12",
  "ink-2": "#141823",
  paper: "#f3f0e8",
  blueprint: "#2e5bff",
  signal: "#ff5a1f",
  done: "#2fd08a",
  "muted-on-ink": "#a3a8b5",
} as const;
