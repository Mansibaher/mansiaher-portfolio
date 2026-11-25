// Canonical origin for metadata, Open Graph and the sitemap.
// 1. NEXT_PUBLIC_SITE_URL, if set.
// 2. Production on Vercel: the custom domain.
// 3. Other Vercel deployments: the deployment's own URL, so previews are
//    self-consistent (and are never indexed, see INDEXABLE).
// 4. Local development.
const PRODUCTION_URL = "https://mansiaher.com";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_ENV === "production"
    ? PRODUCTION_URL
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const SITE_NAME = "Mansi Aher";
export const SITE_TITLE = "Mansi Aher · Software Engineer, Backend & AI/ML";
export const SITE_DESCRIPTION =
  "Software engineer focused on backend systems, AI/ML and intelligent systems. Projects include DevPilot AI code search, DataGuard data-quality pipelines, a RAG document copilot and water-leak detection research.";

/** Preview and development deployments on Vercel must not be indexed by search engines. */
export const INDEXABLE = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
