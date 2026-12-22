import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// One page; no lastModified — a build timestamp would claim edits that didn't happen.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, priority: 1 }];
}

/** A static export needs this said explicitly (D-033). */
export const dynamic = "force-static";
