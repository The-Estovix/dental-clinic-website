import type { MetadataRoute } from "next";
import { indexingEnabled, siteOrigin } from "@/lib/site/seo";

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  if (!origin || !indexingEnabled()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/auth"] },
    sitemap: `${origin}/sitemap.xml`,
  };
}
