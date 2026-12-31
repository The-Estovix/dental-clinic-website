// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { branches } from "@/data/placeholder/branches";
import { services } from "@/data/placeholder/services";
import { settings } from "@/data/placeholder/settings";
import robots from "@/app/robots";
import {
  branchStructuredData,
  breadcrumbStructuredData,
  buildSitemap,
  pageMetadata,
  indexingEnabled,
  serializeJsonLd,
  siteOrigin,
} from "../seo";

const liveSettings = {
  ...settings,
  isPlaceholder: false,
  seo: {
    title: "Clinic",
    description: "Dental care",
    imageUrl: "https://cdn.example.com/share.jpg",
  },
};
const branch = {
  ...branches[0],
  isPlaceholder: false,
  phones: ["+91 12345 67890"],
};
const service = { ...services[0], isPlaceholder: false };

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://clinic.example");
  vi.stubEnv("SITE_INDEXING_ENABLED", "true");
  vi.stubEnv("VERCEL_ENV", "production");
});
afterEach(() => vi.unstubAllEnvs());

describe("SEO configuration", () => {
  it.each([
    "",
    "http://clinic.example",
    "https://user@clinic.example",
    "https://clinic.example/subpath",
    "https://clinic.example/?query=x",
    "https://clinic.example/#hash",
  ])("rejects invalid canonical origins: %s", (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    expect(siteOrigin()).toBeNull();
    expect(indexingEnabled()).toBe(false);
  });
  it("blocks preview indexing even when production config is copied", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(indexingEnabled()).toBe(false);
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });
  it("requires explicit launch opt-in", () => {
    vi.stubEnv("SITE_INDEXING_ENABLED", "");
    expect(indexingEnabled()).toBe(false);
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    expect(buildSitemap(liveSettings, [branch], [service])).toEqual([]);
  });
  it("disallows admin and auth when indexing is enabled", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/auth"] },
      sitemap: "https://clinic.example/sitemap.xml",
    });
  });
});

describe("page metadata", () => {
  it("sets absolute canonicals, social metadata, and title without duplicate branding", () => {
    expect(
      pageMetadata(liveSettings, {
        path: "/book-appointment",
        title: "Booking | Clinic",
        description: "Book now",
      }),
    ).toMatchObject({
      title: { absolute: "Booking | Clinic" },
      description: "Book now",
      alternates: { canonical: "https://clinic.example/book-appointment" },
      robots: { index: true, follow: true },
      openGraph: {
        type: "website",
        title: "Booking | Clinic",
        url: "https://clinic.example/book-appointment",
        images: [{ url: liveSettings.seo.imageUrl, alt: "Booking | Clinic" }],
      },
      twitter: {
        card: "summary_large_image",
        images: [liveSettings.seo.imageUrl],
      },
    });
  });
  it("uses a treatment image before the default sharing image", () => {
    const meta = pageMetadata(liveSettings, {
      path: "/treatments/checkup",
      title: "Checkup",
      description: "A checkup",
      imageUrl: "https://cdn.example.com/checkup.jpg",
    });
    expect(meta.twitter).toMatchObject({
      images: ["https://cdn.example.com/checkup.jpg"],
    });
  });
  it("does not index placeholder settings or placeholder details", () => {
    const page = { path: "/", title: "Clinic", description: "Care" };
    expect(pageMetadata(settings, page).robots).toEqual({
      index: false,
      follow: false,
    });
    expect(
      pageMetadata(liveSettings, { ...page, isPlaceholder: true }).robots,
    ).toEqual({ index: false, follow: false });
  });
  it("does not make up a canonical URL when configuration is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(
      pageMetadata(liveSettings, {
        path: "/",
        title: "Clinic",
        description: "Care",
      }).alternates,
    ).toBeUndefined();
  });
});

describe("sitemap and structured data", () => {
  it("only includes verified, published public pages", () => {
    expect(
      buildSitemap(
        liveSettings,
        [
          branch,
          { ...branch, slug: "hidden", isPublished: false },
          { ...branch, slug: "placeholder", isPlaceholder: true },
        ],
        [service, { ...service, slug: "hidden", isPublished: false }],
      ),
    ).toEqual([
      { url: "https://clinic.example/" },
      { url: "https://clinic.example/book-appointment" },
      { url: "https://clinic.example/branches/" + branch.slug },
      { url: "https://clinic.example/treatments/" + service.slug },
    ]);
    expect(buildSitemap(settings, [branch], [service])).toEqual([]);
  });
  it("does not publish local-business structured data from placeholders or hidden branches", () => {
    expect(branchStructuredData(settings, branch)).toBeNull();
    expect(branchStructuredData(liveSettings, branches[0])).toBeNull();
    expect(
      branchStructuredData(liveSettings, { ...branch, isPublished: false }),
    ).toBeNull();
  });
  it("uses only actual branch contact details and escapes script-breaking text", () => {
    const maliciousName = "</script><script>alert(1)</script>";
    const data = branchStructuredData(
      { ...liveSettings, clinicName: maliciousName },
      branch,
    );
    expect(data).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Dentist",
      name: maliciousName,
      address: { "@type": "PostalAddress", streetAddress: branch.address },
      telephone: branch.phones[0],
      url: "https://clinic.example/branches/" + branch.slug,
    });
    const json = serializeJsonLd(data!);
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual(data);
  });
});

describe("breadcrumbs", () => {
  it("lists only real navigable pages and their canonical URLs", () => {
    expect(
      breadcrumbStructuredData(liveSettings, {
        path: "/treatments/general-dentistry",
        title: "General dentistry",
      }),
    ).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, item: "https://clinic.example/" },
        {
          position: 2,
          item: "https://clinic.example/treatments/general-dentistry",
          name: "General dentistry",
        },
      ],
    });
    expect(
      breadcrumbStructuredData(liveSettings, {
        path: "//bad.example",
        title: "Bad",
      }),
    ).toBeNull();
    expect(
      breadcrumbStructuredData(liveSettings, {
        path: "/branches/test",
        title: "Test",
        isPlaceholder: true,
      }),
    ).toBeNull();
    expect(
      branchStructuredData(liveSettings, { ...branch, address: "" }),
    ).toBeNull();
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(
      breadcrumbStructuredData(liveSettings, {
        path: "/book-appointment",
        title: "Book",
      }),
    ).toBeNull();
  });
});
