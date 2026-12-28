import type { z } from "zod";
import type { Links } from "./schema";

// Mirrors docs/CONTENT.md §6–7.
export const links = {
  // ⚠️ Q10: clean URL + UTM instead of the poster's personal referral link.
  register:
    "https://unstop.com/p/nirmaan-27-mukesh-patel-school-of-technology-management-and-engineering-nmims-mumbai-1844726?utm_source=website&utm_medium=cta&utm_campaign=nirmaan27",
  registerUnconfirmed: true,
  whatsapp: "https://chat.whatsapp.com/JUhBayMIVYO00mb2YuXuA7",
  email: "sparc.mpstme@outlook.com",
  maps: "https://www.google.com/maps/search/?api=1&query=MPSTME+NMIMS+Vile+Parle+Mumbai",
  // Same place query as `maps`, in Google's keyless embed form (loaded only on click, D-024).
  mapsEmbed: "https://www.google.com/maps?q=MPSTME+NMIMS+Vile+Parle+Mumbai&output=embed",
  instagram: "https://www.instagram.com/sparc_mpstme/",
  linkedin: "https://www.linkedin.com/company/sparc-mpstme",
  discord: "https://discord.gg/enYEtUgJmY",
} satisfies z.input<typeof Links>;
