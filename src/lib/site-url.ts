/** The Cloudflare Worker's address: Workers doesn't tell the build (D-034). */
const WORKER_URL = "https://sparc.nirmaan27.workers.dev";

/**
 * Absolute site origin for canonical links, the sitemap and share images.
 * NEXT_PUBLIC_SITE_URL wins; on Vercel without it, the project's production
 * domain; on Cloudflare Pages, the project's address without the deployment's
 * hash or branch label (abc123.name.pages.dev → name.pages.dev);
 * on Cloudflare Workers, WORKER_URL; locally, localhost. The final domain is PRD Q9.
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return new URL(explicit).origin;
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  const pages = env.CF_PAGES_URL?.trim();
  if (pages) return `https://${new URL(pages).hostname.split(".").slice(-3).join(".")}`;
  if (env.WORKERS_CI === "1") return WORKER_URL;
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl(process.env);
