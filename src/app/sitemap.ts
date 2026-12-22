import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// One page; no lastModified — a build timestamp would claim edits that didn't happen.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, priority: 1 }];
}
