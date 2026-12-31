import type { Metadata, MetadataRoute } from "next";
import type { Branch, Service, WebsiteSettings } from "@/data/types";

/** Canonical URLs are never inferred from a visitor's request or a preview hostname. */
export function siteOrigin(): string | null {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** Opt in only after launch approval; Vercel previews stay excluded even if env is copied. */
export function indexingEnabled(): boolean {
  return Boolean(
    siteOrigin() &&
    process.env.SITE_INDEXING_ENABLED === "true" &&
    (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production"),
  );
}

type PageSeo = {
  path: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  isPlaceholder?: boolean;
};

export function pageMetadata(
  settings: WebsiteSettings,
  page: PageSeo,
): Metadata {
  const origin = siteOrigin();
  const canonical = origin ? new URL(page.path, origin).href : undefined;
  const index =
    indexingEnabled() && !settings.isPlaceholder && !page.isPlaceholder;
  const imageUrl =
    page.imageUrl || settings.seo.imageUrl || settings.hero.posterUrl;
  const images = imageUrl ? [{ url: imageUrl, alt: page.title }] : undefined;
  return {
    title: { absolute: page.title },
    description: page.description,
    robots: { index, follow: index },
    ...(canonical && { alternates: { canonical } }),
    openGraph: {
      type: "website",
      siteName: settings.clinicName,
      title: page.title,
      description: page.description,
      ...(canonical && { url: canonical }),
      ...(images && { images }),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: page.title,
      description: page.description,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}

export function buildSitemap(
  settings: WebsiteSettings,
  branches: Branch[],
  services: Service[],
): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  if (!origin || !indexingEnabled() || settings.isPlaceholder) return [];
  const paths = [
    "/",
    "/book-appointment",
    ...branches
      .filter((b) => b.isPublished && !b.isPlaceholder)
      .map((b) => `/branches/${b.slug}`),
    ...services
      .filter((s) => s.isPublished && !s.isPlaceholder)
      .map((s) => `/treatments/${s.slug}`),
  ];
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}

/** Only emit real, published information actually displayed on the branch page. */
export function branchStructuredData(
  settings: WebsiteSettings,
  branch: Branch,
) {
  const origin = siteOrigin();
  if (
    !origin ||
    !indexingEnabled() ||
    settings.isPlaceholder ||
    branch.isPlaceholder ||
    !branch.isPublished ||
    !branch.address.trim()
  )
    return null;
  const url = new URL(`/branches/${branch.slug}`, origin).href;
  return {
    "@context": "https://schema.org",
    "@type": "Dentist",
    "@id": `${url}#dentist`,
    name: settings.clinicName,
    url,
    address: { "@type": "PostalAddress", streetAddress: branch.address },
    ...(branch.photoUrls.length > 0 && { image: branch.photoUrls }),
    ...(branch.phones[0] && { telephone: branch.phones[0] }),
    ...(branch.mapUrl && { hasMap: branch.mapUrl }),
  };
}

/** JSON text for a native script element: escape '<' to prevent closing the script. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Breadcrumbs describe only published, indexable pages. No imaginary category URLs. */
export function breadcrumbStructuredData(
  settings: WebsiteSettings,
  page: Pick<PageSeo, "path" | "title" | "isPlaceholder">,
) {
  const origin = siteOrigin();
  if (
    !origin ||
    !indexingEnabled() ||
    settings.isPlaceholder ||
    page.isPlaceholder
  )
    return null;
  if (
    !/^\/(?:branches|treatments)\/[a-z0-9-]+$/.test(page.path) &&
    page.path !== "/book-appointment"
  )
    return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: origin + "/" },
      {
        "@type": "ListItem",
        position: 2,
        name: page.title,
        item: origin + page.path,
      },
    ],
  };
}
