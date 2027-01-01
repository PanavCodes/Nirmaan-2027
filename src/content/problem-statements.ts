import type { z } from "zod";
import { dates } from "./dates";
import type { ProblemSet } from "./schema";

// Same for all four briefs ("Online submission").
const deliverables = [
  "A presentation of 6 to 8 slides in the Nirmaan '27 template",
  "A demo video of up to 3 minutes replaying the reference scenario",
  "A GitHub repository with commit history",
];

// From the organisers' documents, 1 Jan 2027 (docs/CONTENT.md §8). The full text
// of each is in ./briefs. Order and numbers: the organisers'.
export const problemStatements = {
  release: dates.problemStatementsRelease,
  items: [
    {
      id: "PS-01",
      slug: "ps-01",
      title: "LaunchSync",
      subtitle: "A cross-team coordination system for new product development",
      domain: "Dr. Rashel",
      company: { name: "Dr. Rashel", logo: { src: "/logos/dr-rashel.png", width: 500, height: 160 } },
      summary: "Keep every team in a product launch informed of what it owes, what it is waiting on and where the launch is stuck.",
      statement:
        "Teams build a system that keeps every team in a product launch informed of what it owes, what it is waiting on and where the launch is stuck, so that hand-offs, not reminders, drive the work.",
      deliverables,
      tags: ["Workflow automation", "AI for operations"],
      files: {
        pdf: "/briefs/nirmaan-27-ps-01-brief.pdf",
        data: "/data/nirmaan-27-ps-01-sample-data.zip",
        dataSize: "10 KB",
      },
    },
    {
      id: "PS-02",
      slug: "ps-02",
      title: "FollowThrough",
      subtitle: "An AI-assisted lead-to-cash engine for B2B equipment sales",
      domain: "IFOC",
      company: { name: "IFOC", logo: { src: "/logos/i-foc.webp", width: 212, height: 91 } },
      summary: "Turn every enquiry into a tracked lead with a clear next step, so no buyer is lost to an unlogged call or a forgotten follow-up.",
      statement:
        "Teams build a system that turns every enquiry into a tracked lead with a clear next step, so that no buyer is lost because a call went unlogged or a follow-up was forgotten.",
      deliverables,
      tags: ["Sales automation", "AI for revenue operations"],
      files: {
        pdf: "/briefs/nirmaan-27-ps-02-brief.pdf",
        data: "/data/nirmaan-27-ps-02-sample-data.zip",
        dataSize: "30 KB",
      },
    },
    {
      id: "PS-03",
      slug: "ps-03",
      title: "Ghost Stock",
      subtitle: "Autonomous order rescue for quick commerce",
      domain: "Zepto",
      company: { name: "Zepto", logo: { src: "/logos/zepto.svg", width: 90, height: 30 } },
      summary: "Predict which “in-stock” items are missing from the shelf, rescue orders at risk within seconds, and learn from every failure.",
      statement:
        "Teams build a system that predicts which “in-stock” items are actually missing from the shelf, rescues orders at risk within seconds, and learns from every failure so it does not repeat.",
      deliverables,
      tags: ["Inventory and fulfilment", "Decision automation"],
      files: {
        pdf: "/briefs/nirmaan-27-ps-03-brief.pdf",
        data: "/data/nirmaan-27-ps-03-sample-data.zip",
        dataSize: "10 MB",
      },
    },
    {
      id: "PS-04",
      slug: "ps-04",
      title: "Campaign Autopilot",
      subtitle: "One brief to an on-brand launch on every channel",
      domain: "Supervity",
      company: { name: "Supervity", logo: { src: "/logos/supervity.webp", width: 1628, height: 430 } },
      summary: "Turn one marketing brief into on-brand posts for every channel, checked in code, published on schedule, held for a human when unsure.",
      statement:
        "Teams build an agent that turns one marketing brief into on-brand posts for every channel, checks each one against brand rules in code, publishes on schedule, and stops for a human whenever something is missing or wrong.",
      deliverables,
      tags: ["Marketing and content", "Publishing automation"],
      files: {
        pdf: "/briefs/nirmaan-27-ps-04-brief.pdf",
        data: "/data/nirmaan-27-ps-04-sample-data.zip",
        dataSize: "92 KB",
      },
    },
  ],
} satisfies z.input<typeof ProblemSet>;
