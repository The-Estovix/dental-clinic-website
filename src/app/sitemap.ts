import type { MetadataRoute } from "next";
import { getSiteData } from "@/lib/site/queries";
import { buildSitemap, indexingEnabled } from "@/lib/site/seo";

// Underlying published content shares the site's cache tag; refresh periodically as a safety net.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingEnabled()) return [];
  const { settings, branches, services } = await getSiteData();
  return buildSitemap(settings, branches, services);
}
