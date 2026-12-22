import type { NextConfig } from "next";

/**
 * Cloudflare Pages sets CF_PAGES=1 and serves plain files, so there the site is
 * exported to `out/` without the chat endpoint: `*.server.ts` routes only exist
 * in the normal build, and the chat panel falls back to the FAQ (D-033).
 */
const isStatic = process.env.CF_PAGES === "1";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching are left off on purpose (D-013):
  // the page is fully static and time-based UI is computed client-side.
  ...(isStatic
    ? { output: "export", pageExtensions: ["tsx", "ts"] }
    : { pageExtensions: ["tsx", "ts", "server.ts"] }),
};

export default nextConfig;
