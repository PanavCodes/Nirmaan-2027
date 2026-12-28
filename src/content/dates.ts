import type { z } from "zod";
import type { Dates } from "./schema";

// Mirrors docs/CONTENT.md §2. All IST.
export const dates = {
  round1Start: { at: "2027-01-01T12:00:00+05:30", precision: "datetime" },
  round1End: { at: "2027-01-23T23:59:00+05:30", precision: "datetime" },
  registrationClose: { at: "2027-01-20T23:59:00+05:30", precision: "datetime" },
  shortlistAnnounce: { at: "2027-01-24T00:00:00+05:30", precision: "date" },
  finale: {
    at: "2027-01-30T00:00:00+05:30",
    precision: "date",
    note: { value: "8:00 AM to 6:00 PM IST" },
  },
  // Released when Round 1 opens.
  problemStatementsRelease: { at: "2027-01-01T12:00:00+05:30", precision: "datetime" },
  prizesReleasedWithinDays: 14,
} satisfies z.input<typeof Dates>;
