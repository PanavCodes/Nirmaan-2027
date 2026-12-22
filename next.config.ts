import type { NextConfig } from "next";

/**
 * Cloudflare serves plain files, so in its builds (Pages sets CF_PAGES=1, Workers
 * sets WORKERS_CI=1) the site is exported to `out/` without the chat endpoint:
 * `*.server.ts` routes only exist in the normal build, and the chat panel falls
 * back to the FAQ (D-033, D-034).
 */
const isStatic = process.env.CF_PAGES === "1" || process.env.WORKERS_CI === "1";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching are left off on purpose (D-013):
  // the page is fully static and time-based UI is computed client-side.
  ...(isStatic
    ? { output: "export", pageExtensions: ["tsx", "ts"] }
    : { pageExtensions: ["tsx", "ts", "server.ts"] }),
};

export default nextConfig;
