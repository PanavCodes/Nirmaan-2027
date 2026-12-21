import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching are left off on purpose (D-013):
  // the page is fully static and time-based UI is computed client-side.
};

export default nextConfig;
