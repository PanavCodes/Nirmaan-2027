import type { z } from "zod";
import type { Prizes } from "./schema";

// Mirrors docs/CONTENT.md §5. The schema checks the podium adds up to totalINR.
const perks = ["Cash prize", "Certificate", "Goodies from Unstop/Notion"];

export const prizes = {
  totalINR: 20000,
  podium: [
    { place: 1, amountINR: 11000, perks },
    { place: 2, amountINR: 6000, perks },
    { place: 3, amountINR: 3000, perks },
  ],
  perksSummary:
    "Cash prizes, in-kind prizes and internship opportunities. Swag from Notion and Unstop for top performers.",
  special: [
    {
      id: "all-girls",
      title: "Best All-Girls Team",
      description:
        "In-kind prize from SheBuilds for the best project built by an all-girls team, plus a certificate.",
      sponsor: "SheBuilds",
      accent: "shebuilds",
    },
    {
      id: "industry-connect",
      title: "Industry Connect",
      description:
        "Businesses that find a team's automation useful can reach out directly for interview or internship opportunities (Pre-Placement Interviews), including I-Foc.",
      accent: "blueprint",
    },
    {
      id: "participation",
      title: "Participation certificate",
      description: "Every participant receives a participation certificate.",
      accent: "signal",
    },
  ],
  releaseNote: "All prizes and certificates are released within 14 days after the event.",
} satisfies z.input<typeof Prizes>;
