import type { z } from "zod";
import { dates } from "./dates";
import type { ProblemSet } from "./schema";

// docs/CONTENT.md §8: TBA. Never add placeholder statements — the UI shows a
// locked state until `items` is filled from the organisers (T-31).
export const problemStatements = {
  release: dates.problemStatementsRelease,
  items: [],
} satisfies z.input<typeof ProblemSet>;
