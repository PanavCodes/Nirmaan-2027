import type { z } from "zod";
import type { Partner } from "./schema";

// Mirrors docs/CONTENT.md §1, plus the user's changes of 22 Dec 2026 (PRD Q7):
// Zepto added, logos from each company's own site. `about` says what the
// company does, in the words of its own site; missing = not known yet (Q17).
export const partners = [
  { name: "SheBuilds", role: "co-organiser", about: "Gives the prize for the best all-girls team." },
  {
    name: "Notion",
    role: "partner",
    about: "All-in-one workspace for notes, docs and projects.",
    logo: { src: "/logos/notion.svg", width: 892, height: 258 },
  },
  {
    name: "Unstop",
    role: "partner",
    about: "Student competitions and hackathons. Registrations run here.",
    logo: { src: "/logos/unstop.svg", width: 2000, height: 796 },
  },
  { name: "I-Foc", role: "partner" },
  {
    name: "Dr. Rashel",
    role: "partner",
    about: "Skincare, haircare and body care brand.",
    logo: { src: "/logos/dr-rashel.png", width: 500, height: 160 },
  },
  {
    name: "Zepto",
    role: "partner",
    about: "Quick commerce app that delivers groceries in minutes.",
    logo: { src: "/logos/zepto.svg", width: 90, height: 30 },
  },
] satisfies z.input<typeof Partner>[];
