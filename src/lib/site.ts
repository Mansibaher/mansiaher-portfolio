// Canonical origin for metadata, Open Graph and the sitemap.
// 1. NEXT_PUBLIC_SITE_URL, set it to the final domain for production.
// 2. On Vercel, the deployment's own URL (system environment variables), so
//    preview links are self-consistent without any configuration.
// 3. Local development.
const vercelHost =
  process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
export const SITE_NAME = "localhost · Mansi Aher";

/** Preview and development deployments on Vercel must not be indexed by search engines. */
export const INDEXABLE = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
