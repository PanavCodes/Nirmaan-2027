import type { z } from "zod";
import type { FaqItem } from "./schema";

// Mirrors docs/CONTENT.md §10. Answers use only facts from CONTENT.md.
export const faq = [
  // The Hackathon
  {
    id: "what-is-nirmaan",
    category: "hackathon",
    q: "What is Nirmaan '27?",
    a: "A national-level AI & workflow automation hackathon by the Smart Process Automation and Research Club, Department of Computer Engineering, Mukesh Patel School of Technology Management & Engineering, Mumbai, co-organised with SheBuilds. Online qualifier, then an on-campus finale.",
  },
  {
    id: "what-to-build",
    category: "hackathon",
    q: "What kind of projects should we build?",
    a: "Find a task worth automating and build a solution that actually delivers. Pick one of the four problem statements on this site. Each has its full brief, a PDF and sample data.",
  },
  {
    id: "ai-experience",
    category: "hackathon",
    q: "Do I need AI/ML experience?",
    a: "No. All skill levels are welcome.",
  },
  {
    id: "registration-fee",
    category: "hackathon",
    q: "Is there a registration fee?",
    a: "Yes, ₹300 per team, paid on Unstop.",
  },
  // Rounds & Judging
  {
    id: "round-1-submission",
    category: "rounds",
    q: "What do we submit in Round 1?",
    a: "Three things, on Unstop: a presentation of 6 to 8 slides in the Nirmaan '27 template, a demo video of up to 3 minutes, and a GitHub repository with commit history.",
  },
  {
    id: "round-1-dates",
    category: "rounds",
    q: "When is Round 1?",
    a: "1 Jan 2027, 12:00 PM to 23 Jan 2027, 11:59 PM IST.",
  },
  {
    id: "results",
    category: "rounds",
    q: "When are results out?",
    a: "24 Jan 2027. Shortlisted teams are notified by email and phone.",
  },
  {
    id: "finale",
    category: "rounds",
    q: "What happens at the finale?",
    a: "Shortlisted teams present to the jury in person at Mukesh Patel School of Technology Management & Engineering, Mumbai, on 30 Jan 2027, 8:00 AM to 6:00 PM IST. Each team gets 10 minutes to present, then 5 minutes of Q&A. Every team member must attend.",
  },
  {
    id: "finale-bring",
    category: "rounds",
    q: "What should we bring to the finale?",
    a: "Your laptop and charger, college ID and a valid government ID. All of these are mandatory.",
  },
  // Teams & Eligibility
  {
    id: "team-size",
    category: "teams",
    q: "How big can a team be?",
    a: "Teams have 1 to 3 members. Solo is allowed.",
  },
  {
    id: "cross-college",
    category: "teams",
    q: "Can my teammates be from other colleges?",
    a: "Yes, cross-college teams are allowed.",
  },
  {
    id: "team-changes",
    category: "teams",
    q: "Can we change our team after registering?",
    a: "No. Teams can't be changed once registered.",
  },
  {
    id: "one-team",
    category: "teams",
    q: "Can I be in more than one team?",
    a: "No. Each participant can be on only one team.",
  },
  {
    id: "who-can-participate",
    category: "teams",
    q: "Who can participate?",
    a: "UG and PG students from any college in India, across engineering, management, arts/commerce/sciences, law and medical streams.",
  },
  // Logistics
  {
    id: "finale-venue",
    category: "logistics",
    q: "Where is the finale?",
    a: "Mukesh Patel School of Technology Management & Engineering, Vile Parle (W), Mumbai 400056.",
  },
  {
    id: "prize-timeline",
    category: "logistics",
    q: "When do winners get prizes?",
    a: "Within 14 days after the event.",
  },
  {
    id: "travel-stay",
    category: "logistics",
    q: "Is travel/stay provided?",
    a: "No, travel and stay are not provided.",
  },
  {
    id: "updates",
    category: "logistics",
    q: "How do I get updates?",
    a: "Join the WhatsApp community or our Discord, and watch your email/phone.",
  },
] satisfies z.input<typeof FaqItem>[];
