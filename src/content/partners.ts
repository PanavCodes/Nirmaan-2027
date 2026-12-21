import type { z } from "zod";
import type { Partner } from "./schema";

// Mirrors docs/CONTENT.md §1. Logos/URLs pending (Q7) — UI typesets wordmarks.
export const partners = [
  { name: "SheBuilds", role: "co-organiser" },
  { name: "Notion", role: "partner" },
  { name: "Unstop", role: "partner" },
  { name: "I-Foc", role: "partner" },
  { name: "Dr. Rashel", role: "partner" },
] satisfies z.input<typeof Partner>[];
