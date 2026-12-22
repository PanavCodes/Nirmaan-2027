/**
 * Absolute site origin for canonical links, the sitemap and share images.
 * NEXT_PUBLIC_SITE_URL wins; on Vercel without it, the project's production
 * domain; locally, localhost. The final domain is PRD Q9.
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return new URL(explicit).origin;
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl(process.env);
