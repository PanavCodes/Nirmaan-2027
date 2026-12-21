import type { z } from "zod";
import type { FaqItem } from "./schema";

// Mirrors docs/CONTENT.md §10. Answers use only facts from CONTENT.md.
export const faq = [
  // The Hackathon
  {
    id: "what-is-nirmaan",
    category: "hackathon",
    q: "What is Nirmaan '27?",
    a: "A national-level AI & workflow automation hackathon by SPARC, MPSTME NMIMS Mumbai, co-organised with SheBuilds. Online qualifier, then an on-campus finale.",
  },
  {
    id: "what-to-build",
    category: "hackathon",
    q: "What kind of projects should we build?",
    a: "Find a task worth automating and build a solution that actually delivers. Problem statements across automation domains are released when Round 1 opens.",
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
    a: "Unstop lists a ₹300 registration fee. Whether it is per team or per person is still to be confirmed.",
    unconfirmed: true,
  },
  // Rounds & Judging
  {
    id: "round-1-submission",
    category: "rounds",
    q: "What do we submit in Round 1?",
    a: "A presentation in the format shared by the organisers, plus a video demonstrating your prototype.",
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
    a: "Shortlisted teams present to the jury in person at MPSTME, Mumbai, on 30 Jan 2027. Attendance is required.",
  },
  // Teams & Eligibility
  {
    id: "team-size",
    category: "teams",
    q: "How big can a team be?",
    a: "1 to 3 members. Solo is allowed.",
  },
  {
    id: "cross-college",
    category: "teams",
    q: "Can my teammates be from other colleges?",
    a: "Yes, cross-college teams are allowed.",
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
    a: "MPSTME, NMIMS, Vile Parle (W), Mumbai 400056.",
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
    a: "Not confirmed yet. Please email sparc.mpstme@outlook.com.",
    unconfirmed: true,
  },
  {
    id: "updates",
    category: "logistics",
    q: "How do I get updates?",
    a: "Join the WhatsApp community, and watch your email/phone.",
  },
] satisfies z.input<typeof FaqItem>[];
