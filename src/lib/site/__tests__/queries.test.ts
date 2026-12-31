import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  // Run the wrapped function directly, so each test sees fresh data.
  unstable_cache: (fn: () => unknown) => fn,
}));

const tables: Record<string, unknown> = {};
let failTable: string | null = null;
let configured = true;

vi.mock("@/lib/supabase/public", () => ({
  hasSupabaseEnv: () => configured,
  createPublicClient: () => ({
    from: (table: string) => {
      const result =
        failTable === table
          ? { data: null, error: { message: "boom" } }
          : { data: tables[table] ?? [], error: null };
      const p = Promise.resolve(result) as Promise<typeof result> & {
        maybeSingle: () => Promise<typeof result>;
      };
      p.maybeSingle = () =>
        Promise.resolve({
          data: Array.isArray(result.data)
            ? (result.data[0] ?? null)
            : result.data,
          error: result.error,
        });
      return { select: () => p };
    },
  }),
}));

import { settings as placeholder } from "@/data/placeholder/settings";
import { getBranchBySlug, getServiceBySlug, getSiteData } from "../queries";

const now = "2026-01-01T00:00:00Z";
const settingsRow = {
  clinic_name: "Live Clinic",
  seo_title: "Live clinic SEO",
  seo_description: "A description",
  seo_image_url: "https://example.com/share.jpg",
  tagline: "t",
  hero_heading: "h",
  hero_description: "d",
  hero_primary_cta_label: "a",
  hero_primary_cta_href: "/",
  hero_secondary_cta_label: "b",
  hero_secondary_cta_href: "/",
  hero_video_urls: [],
  hero_poster_url: null,
  hero_poster_alt: "",
  highlights: [],
  about_heading: "about",
  about_paragraphs: [],
  email: "e@x.com",
  whatsapp_number: "1",
  instagram_url: "",
  facebook_url: "",
  is_placeholder: false,
};
const branch = (id: string, published: boolean) => ({
  id,
  name: `Branch ${id}`,
  slug: `branch-${id}`,
  address: "a",
  phones: [],
  email: "",
  map_url: "",
  opening_hours: [],
  photo_urls: [`https://example.com/branches/${id}.jpg`],
  is_published: published,
  sort_order: 0,
  is_placeholder: false,
  created_at: now,
  updated_at: now,
});
const service = (id: string, published: boolean) => ({
  id,
  title: `Service ${id}`,
  slug: `service-${id}`,
  short_description: "s",
  long_description: "long text",
  sub_treatments: [{ title: "Sub", description: "d" }],
  image_url: null,
  is_published: published,
  sort_order: 0,
  is_placeholder: false,
  created_at: now,
  updated_at: now,
});

beforeEach(() => {
  failTable = null;
  configured = true;
  for (const k of Object.keys(tables)) delete tables[k];
  tables.website_settings = [settingsRow];
  tables.branches = [branch("1", true), branch("2", false)];
  tables.services = [service("1", true), service("2", false)];
  tables.branch_services = [
    { branch_id: "1", service_id: "1" },
    { branch_id: "1", service_id: "2" },
  ];
});
afterEach(() => vi.clearAllMocks());

describe("getSiteData", () => {
  it("reads settings and returns published rows only", async () => {
    const site = await getSiteData();
    expect(site.settings.clinicName).toBe("Live Clinic");
    expect(site.settings.seo).toEqual({
      title: "Live clinic SEO",
      description: "A description",
      imageUrl: "https://example.com/share.jpg",
    });
    expect(site.branches.map((b) => b.id)).toEqual(["1"]);
    expect(site.services.map((s) => s.id)).toEqual(["1"]);
    expect(site.servicesByBranch["1"].map((s) => s.id)).toEqual(["1"]);
    expect(Object.keys(site.serviceDetails)).toEqual(["1"]);
  });

  it("returns empty lists, not placeholders, when the database has no rows", async () => {
    tables.branches = [];
    tables.services = [];
    const site = await getSiteData();
    expect(site.branches).toEqual([]);
    expect(site.services).toEqual([]);
    expect(site.testimonials).toEqual([]);
  });

  it("does not publish demo contacts when the configured database lacks settings", async () => {
    tables.website_settings = [];
    await expect(getSiteData()).rejects.toThrow("Website settings are missing");
  });
  it("uses placeholders only in an unconfigured development environment", async () => {
    configured = false;
    const site = await getSiteData();
    expect(site.settings.clinicName).toBe(placeholder.clinicName);
    expect(site.settings.whatsappNumber).toBe("");
    expect(site.settings.email).toBe("");
    expect(site.settings.social).toEqual({ instagram: "", facebook: "" });
    expect(
      site.branches.every((b) => !b.phones.length && !b.mapUrl && !b.email),
    ).toBe(true);
  });

  it("throws when a read fails so the failure is not cached", async () => {
    failTable = "branches";
    await expect(getSiteData()).rejects.toThrow("Could not load site content");
  });
});

describe("branch and treatment lookups", () => {
  it("finds a published branch with its treatments", async () => {
    const found = await getBranchBySlug("branch-1");
    expect(found?.services.map((s) => s.slug)).toEqual(["service-1"]);
    expect(found?.branch.photoUrls).toEqual([
      "https://example.com/branches/1.jpg",
    ]);
  });

  it("returns null for a hidden or unknown branch", async () => {
    expect(await getBranchBySlug("branch-2")).toBeNull();
    expect(await getBranchBySlug("nope")).toBeNull();
  });

  it("finds a published treatment with details and the branches offering it", async () => {
    const found = await getServiceBySlug("service-1");
    expect(found?.details.longDescription).toBe("long text");
    expect(found?.details.subTreatments).toHaveLength(1);
    expect(found?.branches.map((b) => b.slug)).toEqual(["branch-1"]);
  });

  it("returns null for a hidden treatment", async () => {
    expect(await getServiceBySlug("service-2")).toBeNull();
  });
});
