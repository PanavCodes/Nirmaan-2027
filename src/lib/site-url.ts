/**
 * Absolute site origin for canonical links, the sitemap and share images.
 * NEXT_PUBLIC_SITE_URL wins; on Vercel without it, the project's production
 * domain; on Cloudflare Pages, the project's address without the deployment's
 * hash or branch label (abc123.name.pages.dev → name.pages.dev);
 * locally, localhost. Cloudflare Workers doesn't tell the build its address, so
 * there NEXT_PUBLIC_SITE_URL has to be set (D-034). The final domain is PRD Q9.
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return new URL(explicit).origin;
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  const pages = env.CF_PAGES_URL?.trim();
  if (pages) return `https://${new URL(pages).hostname.split(".").slice(-3).join(".")}`;
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl(process.env);
