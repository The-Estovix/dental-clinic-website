// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  argOf,
  createFakeDb,
  jpeg,
  used,
  type Query,
} from "@/lib/cms/__tests__/fake-db";

const assertAdmin = vi.fn();
vi.mock("@/lib/auth/admin", () => ({ assertAdmin: () => assertAdmin() }));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  updateTag: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));

let db: ReturnType<typeof createFakeDb>;
let handler: (q: Query) => { data?: unknown; error?: unknown } | undefined;
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => db.client,
}));

import { saveMedia } from "../gallery/actions";
import { saveTestimonial } from "../testimonials/actions";

const ID = "66666666-6666-4666-8666-666666666666";

const form = (fields: Record<string, string | File>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
};

beforeEach(() => {
  vi.clearAllMocks();
  assertAdmin.mockResolvedValue({ ok: true });
  handler = (q) =>
    used(q, "insert") || used(q, "update")
      ? { data: { id: ID } }
      : { data: null };
  db = createFakeDb((q) => handler(q));
});

describe("saveMedia", () => {
  const fields = {
    type: "image",
    category: "Clinic",
    caption: "Reception",
    branchId: "",
    isPublished: "on",
  };

  it("requires an admin", async () => {
    assertAdmin.mockRejectedValue(new Error("Forbidden"));
    await expect(saveMedia({}, form(fields))).rejects.toThrow("Forbidden");
    expect(db.queries).toHaveLength(0);
  });

  it("uploads an image and adds it to the gallery", async () => {
    await expect(
      saveMedia({}, form({ ...fields, file: jpeg() })),
    ).rejects.toThrow("REDIRECT:/dashboard/gallery");
    const row = argOf(db.writes("website_media", "insert")[0], "insert") as {
      url: string;
      branch_id: string | null;
    };
    expect(row.url).toMatch(/gallery\/.+\.jpg$/);
    expect(row.branch_id).toBeNull();
  });

  it("adds several chosen files as separate gallery items", async () => {
    const fd = form({ ...fields, file: jpeg() });
    fd.append("file", jpeg());
    fd.append("file", jpeg());
    await expect(saveMedia({}, fd)).rejects.toThrow(
      "REDIRECT:/dashboard/gallery",
    );
    const rows = argOf(db.writes("website_media", "insert")[0], "insert") as {
      url: string;
      sort_order: number;
    }[];
    expect(rows).toHaveLength(3);
    expect(new Set(rows.map((r) => r.url)).size).toBe(3);
    expect(rows.map((r) => r.sort_order)).toEqual([0, 1, 2]);
  });

  it("accepts a hosted video link", async () => {
    await expect(
      saveMedia(
        {},
        form({ ...fields, type: "video", fileUrl: "https://vimeo.com/123" }),
      ),
    ).rejects.toThrow("REDIRECT");
    expect(
      argOf(db.writes("website_media", "insert")[0], "insert"),
    ).toMatchObject({ type: "video", url: "https://vimeo.com/123" });
  });

  it("needs a file or link", async () => {
    const r = await saveMedia({}, form(fields));
    expect(r.fieldErrors?.file).toMatch(/Add a image file or paste a link/);
    expect(db.writes("website_media", "insert")).toHaveLength(0);
  });

  it("rejects a non-https link, a fake image and a video sent as an image", async () => {
    expect(
      (await saveMedia({}, form({ ...fields, fileUrl: "http://x.com/a.jpg" })))
        .fieldErrors?.file,
    ).toMatch(/https/);
    expect(
      (
        await saveMedia(
          {},
          form({
            ...fields,
            file: new File(["<svg/>"], "a.jpg", { type: "image/jpeg" }),
          }),
        )
      ).fieldErrors?.file,
    ).toMatch(/Wrong file type/);
    const mp4 = new File(
      [new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0, 0])],
      "a.mp4",
      { type: "video/mp4" },
    );
    expect(
      (await saveMedia({}, form({ ...fields, file: mp4 }))).fieldErrors?.file,
    ).toMatch(/Wrong file type/);
    expect(db.writes("website_media", "insert")).toHaveLength(0);
  });

  it("will not change the kind of an existing item", async () => {
    handler = () => ({ data: { url: "https://v.com/x", type: "video" } });
    const r = await saveMedia(
      {},
      form({ ...fields, id: ID, fileUrl: "https://v.com/y" }),
    );
    expect(r.ok).toBe(false);
    expect(db.writes("website_media", "update")).toHaveLength(0);
  });

  it("keeps the current file when editing without choosing a new one", async () => {
    const url = "http://x/storage/v1/object/public/images/gallery/a.jpg";
    handler = (q) =>
      used(q, "update")
        ? { data: { id: ID } }
        : { data: { url, type: "image" } };
    const r = await saveMedia({}, form({ ...fields, id: ID }));
    expect(r.ok).toBe(true);
    expect(
      argOf(db.writes("website_media", "update")[0], "update"),
    ).toMatchObject({ url });
    expect(db.remove).not.toHaveBeenCalled();
  });
});

describe("saveTestimonial", () => {
  const fields = {
    patientName: "Anita",
    text: "Very gentle and thorough care.",
    rating: "5",
    source: "Google reviews",
  };

  it("requires an admin", async () => {
    assertAdmin.mockRejectedValue(new Error("Unauthorized"));
    await expect(saveTestimonial({}, form(fields))).rejects.toThrow(
      "Unauthorized",
    );
  });

  it("adds a hidden testimonial by default", async () => {
    await expect(saveTestimonial({}, form(fields))).rejects.toThrow(
      "REDIRECT:/dashboard/testimonials",
    );
    expect(
      argOf(db.writes("testimonials", "insert")[0], "insert"),
    ).toMatchObject({ rating: 5, is_approved: false, patient_name: "Anita" });
  });

  it("approves when the box is ticked", async () => {
    handler = (q) => (used(q, "update") ? { data: { id: ID } } : undefined);
    const r = await saveTestimonial(
      {},
      form({ ...fields, id: ID, isApproved: "on" }),
    );
    expect(r.ok).toBe(true);
    expect(
      argOf(db.writes("testimonials", "update")[0], "update"),
    ).toMatchObject({ is_approved: true });
  });

  it.each([
    ["rating 0", { rating: "0" }],
    ["rating 6", { rating: "6" }],
    ["rating text", { rating: "five" }],
    ["short text", { text: "ok" }],
    ["no name", { patientName: "" }],
  ])("rejects %s", async (_n, patch) => {
    const r = await saveTestimonial({}, form({ ...fields, ...patch }));
    expect(r.ok).toBe(false);
    expect(db.writes("testimonials", "insert")).toHaveLength(0);
  });

  it("reports a testimonial that no longer exists", async () => {
    handler = () => ({ data: null });
    const r = await saveTestimonial({}, form({ ...fields, id: ID }));
    expect(r.error).toMatch(/no longer exists/);
  });
});
