import type { z } from "zod";
import type { Event } from "./schema";

// Mirrors docs/CONTENT.md §1, §4, §6. Edit CONTENT.md first, then this file.
export const event = {
  name: "Nirmaan '27",
  shortName: "Nirmaan",
  year: "'27",
  devanagari: "निर्माण",
  devanagariMeaning: "construction / creation",
  tagline: "Build beyond boundaries.",
  type: "National-level AI & Workflow Automation Hackathon",
  theme: "AI / Workflow Automation",
  format: "Online qualifier + on-campus Grand Finale",
  coreIdea: "Find a task worth automating, and build a solution that actually delivers.",
  description:
    "Nirmaan is the flagship hackathon of the Smart Process Automation and Research Club, under the Department of Computer Engineering. It brings together developers, problem-solvers and builders to tackle real-world problems through AI and workflow automation, starting with an online qualifier and ending in an on-campus finale.",
  organiser: {
    short: "SPARC",
    full: "Smart Process Automation and Research Club",
    department: "Department of Computer Engineering",
    institute: "Mukesh Patel School of Technology Management & Engineering, Mumbai",
    logo: { src: "/logos/sparc.svg", width: 1064, height: 724 },
  },
  coOrganiser: "SheBuilds",
  team: { min: 1, max: 3, soloAllowed: true, crossCollege: true },
  eligibility: {
    openTo: "Students from colleges across India",
    skillLevel: "All skill levels welcome",
    levels: ["Undergraduate", "Postgraduate"],
    streams: ["Engineering", "Management", "Arts, Commerce & Sciences", "Law", "Medical"],
  },
  fee: { value: { amountINR: 300, basis: "per team" } },
  registrationPlatform: "Unstop",
  venue: {
    name: "Mukesh Patel School of Technology Management & Engineering",
    shortName: "MPSTME",
    institution: "SVKM's NMIMS",
    area: "Vile Parle (West)",
    city: "Mumbai",
    pincode: "400056",
  },
} satisfies z.input<typeof Event>;
