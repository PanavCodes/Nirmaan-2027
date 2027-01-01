import type { z } from "zod";
import { dates } from "./dates";
import type { Stage } from "./schema";

// Mirrors docs/CONTENT.md §3 and the five pipeline stages in DESIGN.md §5.6.
export const rounds = [
  {
    id: "registration",
    title: "Registrations open",
    end: dates.registrationClose,
    summary: "Register your team on Unstop.",
    details: ["Solo or teams of up to 3.", "Cross-college teams allowed."],
  },
  {
    id: "round1",
    title: "Round 1 · Online Qualifier",
    start: dates.round1Start,
    end: dates.round1End,
    summary: "Submit a presentation, a demo video and a GitHub repository on Unstop.",
    details: [
      "A presentation of 6 to 8 slides in the Nirmaan '27 template.",
      "A demo video of up to 3 minutes replaying the reference scenario in your problem statement.",
      "A GitHub repository with commit history.",
      "Submissions are assessed by the organising and evaluation panel.",
    ],
    mode: "online",
  },
  {
    id: "regClose",
    title: "Registration deadline",
    start: dates.registrationClose,
    summary: "Last day to register on Unstop.",
    details: ["Teams can't be changed once registered."],
  },
  {
    id: "shortlist",
    title: "Shortlist announced",
    start: dates.shortlistAnnounce,
    summary: "By email and phone.",
    details: ["Shortlisted teams are notified by email and phone."],
  },
  {
    id: "finale",
    title: "Round 2 · Grand Finale (Offline)",
    start: dates.finale,
    summary: "Present to the jury in person. Attendance required.",
    details: [
      "Shortlisted teams present their solutions to the jury at Mukesh Patel School of Technology Management & Engineering, Vile Parle, Mumbai 400056.",
      "Each team gets 10 minutes to present, then 5 minutes of Q&A.",
      "Every team member must attend in person, or the team is disqualified.",
      "Bring your laptop and charger, college ID and government ID.",
    ],
    mode: "offline",
  },
] satisfies z.input<typeof Stage>[];
