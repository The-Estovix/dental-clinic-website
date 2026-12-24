// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

import { saveBranch } from "../branches/actions";
import { saveService } from "../services/actions";

const SERVICE_A = "11111111-1111-4111-8111-111111111111";
const BRANCH_ID = "33333333-3333-4333-8333-333333333333";

const form = (fields: Record<string, string | string[] | File | File[]>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    for (const item of Array.isArray(v) ? v : [v]) fd.append(k, item);
  }
  return fd;
};

const branchFields = {
  name: "Kottayam Branch",
  slug: "",
  address: "Main Road",
  phones: "+91 98765 43210\n+91 91234 56789",
  email: "",
  mapUrl: "https://maps.google.com/?q=x",
  hours: "Mon - Sat | 9 AM - 6 PM",
  isPublished: "on",
  serviceIds: [SERVICE_A],
};

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://x");
  vi.clearAllMocks();
  assertAdmin.mockResolvedValue({ ok: true });
  handler = (q) => (used(q, "rpc") ? { data: BRANCH_ID } : { data: null });
  db = createFakeDb((q) => handler(q));
});

afterEach(() => vi.unstubAllEnvs());

describe("saveBranch", () => {
  it("stops before touching data when the admin check fails", async () => {
    assertAdmin.mockRejectedValue(new Error("Forbidden"));
    await expect(saveBranch({}, form(branchFields))).rejects.toThrow(
      "Forbidden",
    );
    expect(db.queries).toHaveLength(0);
  });

  it("creates a branch with a slug from the name, links its treatments, then redirects", async () => {
    await expect(saveBranch({}, form(branchFields))).rejects.toThrow(
      "REDIRECT:/dashboard/branches",
    );
    const [rpc] = db.queries;
    expect(argOf(rpc, "rpc")).toMatchObject({
      p_table: "branches",
      p_id: null,
      p_related_ids: [SERVICE_A],
      p_values: {
        name: "Kottayam Branch",
        slug: "kottayam-branch",
        phones: ["+91 98765 43210", "+91 91234 56789"],
        opening_hours: [{ days: "Mon - Sat", hours: "9 AM - 6 PM" }],
        is_published: true,
      },
    });
    expect(db.queries).toHaveLength(1);
  });

  it("returns field errors and keeps the typed values", async () => {
    const r = await saveBranch(
      {},
      form({ ...branchFields, phones: "123", mapUrl: "javascript:alert(1)" }),
    );
    expect(r.ok).toBe(false);
    expect(r.fieldErrors).toHaveProperty("phones");
    expect(r.fieldErrors).toHaveProperty("mapUrl");
    expect(r.values?.name).toBe("Kottayam Branch");
    expect(r.lists?.serviceIds).toEqual([SERVICE_A]);
    expect(db.queries.filter((q) => used(q, "rpc"))).toHaveLength(0);
  });

  it("explains a web address that is already taken and cleans up new photos", async () => {
    handler = (q) =>
      used(q, "rpc") ? { error: { code: "23505" } } : { data: null };
    const r = await saveBranch({}, form({ ...branchFields, photos: [jpeg()] }));
    expect(r.fieldErrors?.slug).toMatch(/already used/);
    expect(db.upload).toHaveBeenCalledOnce();
    expect(db.remove).toHaveBeenCalledOnce();
  });

  it("retains an upload if the database response is unconfirmed", async () => {
    handler = () => ({ error: { code: "", message: "Connection lost" } });
    const result = await saveBranch(
      {},
      form({ ...branchFields, photos: [jpeg()] }),
    );
    expect(result.error).toMatch(/Could not confirm/);
    expect(db.upload).toHaveBeenCalledOnce();
    expect(db.remove).not.toHaveBeenCalled();
  });

  it("cleans up a new upload if a selected relationship was deleted", async () => {
    handler = () => ({ error: { code: "23503" } });
    const result = await saveBranch(
      {},
      form({ ...branchFields, photos: [jpeg()] }),
    );
    expect(result.error).toMatch(/relationship no longer exists/);
    expect(db.remove).toHaveBeenCalledOnce();
    expect(db.queries).toHaveLength(1);
  });

  it("rejects a photo that is not an image without saving", async () => {
    const r = await saveBranch(
      {},
      form({
        ...branchFields,
        photos: [new File(["<html>"], "a.jpg", { type: "image/jpeg" })],
      }),
    );
    expect(r.fieldErrors?.photos).toMatch(/Wrong file type/);
    expect(db.queries.filter((q) => used(q, "rpc"))).toHaveLength(0);
  });

  it("limits a branch to 8 photos, counting the ones it keeps", async () => {
    const existing = Array.from(
      { length: 7 },
      (_, i) => `http://x/storage/v1/object/public/images/branches/${i}.jpg`,
    );
    handler = (q) =>
      q.table === "branches" && used(q, "select") && !used(q, "update")
        ? { data: { photo_urls: existing } }
        : { data: BRANCH_ID };
    const r = await saveBranch(
      {},
      form({
        ...branchFields,
        id: BRANCH_ID,
        photos: [jpeg("1.jpg"), jpeg("2.jpg")],
      }),
    );
    expect(r.fieldErrors?.photos).toMatch(/at most 8/);
    expect(db.upload).not.toHaveBeenCalled();
  });

  it("edits in place, removes a photo from the row and from storage", async () => {
    const keep = "http://x/storage/v1/object/public/images/branches/keep.jpg";
    const drop = "http://x/storage/v1/object/public/images/branches/drop.jpg";
    handler = (q) =>
      q.table === "branches" && !used(q, "update")
        ? { data: { photo_urls: [keep, drop] } }
        : { data: BRANCH_ID };
    const r = await saveBranch(
      {},
      form({
        ...branchFields,
        id: BRANCH_ID,
        removePhoto: [drop, "http://evil/other.jpg"],
      }),
    );
    expect(r).toMatchObject({ ok: true, message: "Saved." });
    const rpc = db.queries.find((q) => used(q, "rpc"))!;
    expect(argOf(rpc, "rpc")).toMatchObject({
      p_id: BRANCH_ID,
      p_values: { photo_urls: [keep] },
      p_related_ids: [SERVICE_A],
    });
    expect(db.remove).toHaveBeenCalledWith(["branches/drop.jpg"]);
    expect(
      db.queries.filter((q) => q.table === "branch_services"),
    ).toHaveLength(0);
  });

  it("reports a missing branch", async () => {
    handler = () => ({ data: null });
    const r = await saveBranch({}, form({ ...branchFields, id: BRANCH_ID }));
    expect(r.error).toMatch(/no longer exists/);
  });

  it("rejects a malformed id", async () => {
    const r = await saveBranch({}, form({ ...branchFields, id: "nope" }));
    expect(r.ok).toBe(false);
    expect(db.queries).toHaveLength(0);
  });
});

describe("saveService", () => {
  const fields = {
    title: "Root canal",
    slug: "",
    shortDescription: "Save the tooth",
    longDescription: "",
    subTreatments: "Single visit | Done in one sitting\nRetreatment",
    isPublished: "on",
    branchIds: [BRANCH_ID],
  };

  it("requires an admin", async () => {
    assertAdmin.mockRejectedValue(new Error("Unauthorized"));
    await expect(saveService({}, form(fields))).rejects.toThrow("Unauthorized");
  });

  it("creates a treatment with sub-treatments and branch links", async () => {
    await expect(saveService({}, form(fields))).rejects.toThrow(
      "REDIRECT:/dashboard/services",
    );
    const [rpc] = db.queries;
    expect(argOf(rpc, "rpc")).toMatchObject({
      p_table: "services",
      p_id: null,
      p_related_ids: [BRANCH_ID],
      p_values: {
        slug: "root-canal",
        sub_treatments: [
          { title: "Single visit", description: "Done in one sitting" },
          { title: "Retreatment", description: "" },
        ],
        image_url: null,
      },
    });
    expect(db.queries).toHaveLength(1);
  });

  it("rejects an oversize or fake image and saves nothing", async () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 1);
    big.set([0xff, 0xd8, 0xff]);
    const tooBig = await saveService(
      {},
      form({
        ...fields,
        image: new File([big], "a.jpg", { type: "image/jpeg" }),
      }),
    );
    expect(tooBig.fieldErrors?.image).toMatch(/too large/);
    const fake = await saveService(
      {},
      form({
        ...fields,
        image: new File(["x"], "a.jpg", { type: "image/jpeg" }),
      }),
    );
    expect(fake.fieldErrors?.image).toMatch(/Wrong file type/);
    expect(db.queries.filter((q) => used(q, "rpc"))).toHaveLength(0);
  });

  it("explains a taken web address", async () => {
    handler = (q) =>
      used(q, "rpc") ? { error: { code: "23505" } } : { data: null };
    const r = await saveService({}, form(fields));
    expect(r.fieldErrors?.slug).toMatch(/already used/);
  });
});
