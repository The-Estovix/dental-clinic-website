// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const assertAdmin = vi.fn();
vi.mock("@/lib/auth/admin", () => ({ assertAdmin: () => assertAdmin() }));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  updateTag: vi.fn(),
}));

let current: Record<string, unknown> | null;
let updateError: unknown;
const updates: Record<string, unknown>[] = [];
const upload = vi.fn();
const remove = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({
      select: () => ({ maybeSingle: async () => ({ data: current }) }),
      update: (arg: Record<string, unknown>) => ({
        eq: async () => {
          updates.push(arg);
          return { error: updateError };
        },
      }),
    }),
    storage: {
      from: () => ({
        upload,
        remove,
        getPublicUrl: (p: string) => ({
          data: { publicUrl: `http://x/storage/v1/object/public/videos/${p}` },
        }),
      }),
    },
  }),
}));

import { saveSettings } from "../settings/actions";
import { saveWebsiteContent } from "../website-content/actions";

const form = (fields: Record<string, string | File>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
};

const heroFields = {
  heroHeading: "Gentle care",
  heroDescription: "Hello",
  primaryLabel: "Book",
  primaryHref: "/#appointment",
  secondaryLabel: "",
  secondaryHref: "",
  posterAlt: "Clinic",
  highlights: "15+ | Years of care",
  aboutHeading: "About",
  aboutText: "One\n\nTwo",
};

beforeEach(() => {
  vi.clearAllMocks();
  updates.length = 0;
  updateError = null;
  current = {
    hero_video_url: null,
    hero_mobile_video_url: null,
    hero_poster_url: null,
    logo_url: null,
    seo_image_url: null,
  };
  assertAdmin.mockResolvedValue({ ok: true });
  upload.mockResolvedValue({ error: null });
});

describe("saveWebsiteContent", () => {
  it("requires an admin before reading the form", async () => {
    assertAdmin.mockRejectedValue(new Error("Forbidden"));
    await expect(saveWebsiteContent({}, form(heroFields))).rejects.toThrow(
      "Forbidden",
    );
    expect(updates).toHaveLength(0);
  });

  it("saves hero, highlights and about", async () => {
    const r = await saveWebsiteContent({}, form(heroFields));
    expect(r).toMatchObject({ ok: true });
    expect(updates[0]).toMatchObject({
      hero_heading: "Gentle care",
      hero_primary_cta_href: "/#appointment",
      highlights: [{ value: "15+", label: "Years of care" }],
      about_paragraphs: ["One", "Two"],
      hero_video_url: null,
    });
  });

  it("keeps what was typed and shows field errors when invalid", async () => {
    const r = await saveWebsiteContent(
      {},
      form({ ...heroFields, primaryHref: "javascript:alert(1)" }),
    );
    expect(r.ok).toBe(false);
    expect(r.fieldErrors?.primaryHref).toBeTruthy();
    expect(r.values?.heroHeading).toBe("Gentle care");
    expect(updates).toHaveLength(0);
  });

  it("rejects a malformed highlight", async () => {
    const r = await saveWebsiteContent(
      {},
      form({ ...heroFields, highlights: "no label" }),
    );
    expect(r.fieldErrors?.highlights).toMatch(/needs a value and a label/);
  });

  it("rejects an oversize hero video on the server and saves nothing", async () => {
    const big = new Uint8Array(50 * 1024 * 1024 + 1);
    big.set([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]);
    const r = await saveWebsiteContent(
      {},
      form({
        ...heroFields,
        heroVideo: new File([big], "a.mp4", { type: "video/mp4" }),
      }),
    );
    expect(r.ok).toBe(false);
    expect(r.fieldErrors?.heroVideo).toMatch(/too large/);
    expect(upload).not.toHaveBeenCalled();
    expect(updates).toHaveLength(0);
  });

  it("rejects a file that is not really a video", async () => {
    const r = await saveWebsiteContent(
      {},
      form({
        ...heroFields,
        heroVideo: new File(["<html>"], "a.mp4", { type: "video/mp4" }),
      }),
    );
    expect(r.fieldErrors?.heroVideo).toMatch(/Wrong file type/);
    expect(updates).toHaveLength(0);
  });

  it("uploads a valid video and deletes the one it replaces", async () => {
    current = {
      ...current,
      hero_video_url: "http://x/storage/v1/object/public/videos/hero/old.mp4",
    };
    const mp4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0, 0]);
    const r = await saveWebsiteContent(
      {},
      form({
        ...heroFields,
        heroVideo: new File([mp4], "a.mp4", { type: "video/mp4" }),
      }),
    );
    expect(r.ok).toBe(true);
    expect(upload).toHaveBeenCalledOnce();
    expect(updates[0].hero_video_url).toMatch(/videos\/hero\/.+\.mp4$/);
    expect(remove).toHaveBeenCalledWith(["hero/old.mp4"]);
  });

  it("reports a database failure", async () => {
    updateError = { message: "boom" };
    const r = await saveWebsiteContent({}, form(heroFields));
    expect(r).toMatchObject({ ok: false, error: "Could not save. Try again." });
  });

  it("fails clearly when the settings row is missing", async () => {
    current = null;
    const r = await saveWebsiteContent({}, form(heroFields));
    expect(r.error).toMatch(/missing/);
  });
});

describe("saveSettings", () => {
  const fields = {
    clinicName: "Diligent Dental Studio",
    tagline: "Counting smiles ahead.",
    email: "hi@clinic.in",
    whatsappNumber: "+91 98765 43210",
    instagramUrl: "https://instagram.com/c",
    facebookUrl: "",
    seoTitle: "",
    seoDescription: "",
  };

  it("requires an admin", async () => {
    assertAdmin.mockRejectedValue(new Error("Unauthorized"));
    await expect(saveSettings({}, form(fields))).rejects.toThrow(
      "Unauthorized",
    );
  });

  it("saves, normalises WhatsApp, and treats an unticked box as unconfirmed", async () => {
    expect(await saveSettings({}, form(fields))).toMatchObject({ ok: true });
    expect(updates[0]).toMatchObject({
      whatsapp_number: "919876543210",
      is_placeholder: true,
    });
    await saveSettings({}, form({ ...fields, confirmed: "on" }));
    expect(updates[1]).toMatchObject({ is_placeholder: false });
  });

  it("rejects an http social link", async () => {
    const r = await saveSettings(
      {},
      form({ ...fields, instagramUrl: "http://insta.com/c" }),
    );
    expect(r.fieldErrors?.instagramUrl).toBeTruthy();
    expect(updates).toHaveLength(0);
  });

  it("rejects a non-image logo", async () => {
    const r = await saveSettings(
      {},
      form({
        ...fields,
        logo: new File(["<svg/>"], "logo.png", { type: "image/png" }),
      }),
    );
    expect(r.fieldErrors?.logo).toMatch(/Wrong file type/);
  });
});
