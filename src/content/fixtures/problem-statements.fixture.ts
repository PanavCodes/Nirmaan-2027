import type { z } from "zod";
import type { ProblemSet } from "../schema";

/**
 * DEV-ONLY fixture for building and checking the released problem cards before
 * the organisers publish real statements (D-023). Loaded only when
 * NODE_ENV=development AND NIRMAAN_FIXTURE_PS=1 — production builds can never
 * reach it. Every string says it is a fixture; none of it is event content.
 */
export const problemStatementsFixture = {
  release: { at: "2026-01-01T12:00:00+05:30", precision: "datetime" },
  items: [1, 2, 3, 4].map((n) => ({
    id: `PS-0${n}`,
    title: `Fixture statement ${n} — not a real problem`,
    domain: "Fixture",
    summary: "Placeholder text for layout testing only. Real statements come from the organisers.",
    statement:
      "This is fixture text used to check the drawer layout in development. It is not a problem statement for Nirmaan '27.",
    deliverables: ["Fixture deliverable one", "Fixture deliverable two"],
    tags: ["fixture", "dev-only"],
  })),
} satisfies z.input<typeof ProblemSet>;
