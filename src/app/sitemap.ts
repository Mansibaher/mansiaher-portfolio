import type { MetadataRoute } from "next";
import { allProjects } from "@/data/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/tour` },
    { url: `${SITE_URL}/world` },
    ...allProjects.map((p) => ({ url: `${SITE_URL}/projects/${p.id}` })),
  ];
}
