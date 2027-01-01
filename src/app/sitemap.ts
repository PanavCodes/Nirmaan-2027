import type { MetadataRoute } from "next";
import { problemHref, releasedProblems } from "@/lib/problems";
import { siteUrl } from "@/lib/site-url";

// No lastModified — a build timestamp would claim edits that didn't happen.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, priority: 1 },
    ...releasedProblems.map((p) => ({ url: `${siteUrl}${problemHref(p.slug)}`, priority: 0.8 })),
  ];
}

/** A static export needs this said explicitly (D-033). */
export const dynamic = "force-static";
