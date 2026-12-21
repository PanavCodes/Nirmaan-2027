import type { z } from "zod";
import type { Dates } from "./schema";

// Mirrors docs/CONTENT.md §2. All IST. ⚠️ = PRD §9 open question.
export const dates = {
  round1Start: { at: "2027-01-01T12:00:00+05:30", precision: "datetime" },
  round1End: { at: "2027-01-23T23:59:00+05:30", precision: "datetime" },
  // ⚠️ Q1: poster says 21 Jan, time not given — 11:59 PM is a placeholder.
  registrationClose: { at: "2027-01-21T23:59:00+05:30", precision: "datetime", unconfirmed: true },
  shortlistAnnounce: { at: "2027-01-24T00:00:00+05:30", precision: "date" },
  // ⚠️ Q2: "8:00 AM – 6:00 PM" (Unstop) vs "10:00 AM onwards" (poster).
  finale: {
    at: "2027-01-30T00:00:00+05:30",
    precision: "date",
    note: { value: "From 10:00 AM IST", unconfirmed: true },
  },
  // ⚠️ Q4: release time unknown — placeholder = Round 1 start.
  problemStatementsRelease: {
    at: "2027-01-01T12:00:00+05:30",
    precision: "datetime",
    unconfirmed: true,
  },
  prizesReleasedWithinDays: 14,
} satisfies z.input<typeof Dates>;
