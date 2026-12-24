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

import { savePerson } from "../doctors/actions";

const ID = "44444444-4444-4444-8444-444444444444";
const BRANCH = "55555555-5555-4555-8555-555555555555";

const form = (fields: Record<string, string | string[] | File>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    for (const item of Array.isArray(v) ? v : [v]) fd.append(k, item);
  }
  return fd;
};

const fields = {
  type: "doctor",
  name: "Dr Rao",
  qualifications: "BDS, MDS",
  specialization: "Orthodontics",
  bio: "Twenty years of practice.",
  isPublished: "on",
  branchIds: [BRANCH],
};

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://x");
  vi.clearAllMocks();
  assertAdmin.mockResolvedValue({ ok: true });
  handler = (q) => (used(q, "rpc") ? { data: ID } : { data: null });
  db = createFakeDb((q) => handler(q));
});

afterEach(() => vi.unstubAllEnvs());

describe("savePerson", () => {
  it("requires an admin", async () => {
    assertAdmin.mockRejectedValue(new Error("Forbidden"));
    await expect(savePerson({}, form(fields))).rejects.toThrow("Forbidden");
    expect(db.queries).toHaveLength(0);
  });

  it("adds a doctor with a photo and branches, then goes back to the doctors list", async () => {
    await expect(
      savePerson({}, form({ ...fields, photo: jpeg("rao.jpg") })),
    ).rejects.toThrow("REDIRECT:/dashboard/doctors");
    const [rpc] = db.queries;
    expect(argOf(rpc, "rpc")).toMatchObject({
      p_table: "doctors",
      p_id: null,
      p_related_ids: [BRANCH],
      p_values: {
        type: "doctor",
        name: "Dr Rao",
        is_published: true,
        photo_url: expect.stringMatching(/people\/.+\.jpg$/),
      },
    });
    expect(db.queries).toHaveLength(1);
  });

  it("adds staff to the same table and returns to the staff list", async () => {
    await expect(
      savePerson({}, form({ ...fields, type: "staff", name: "Meera" })),
    ).rejects.toThrow("REDIRECT:/dashboard/staff");
    expect(argOf(db.queries[0], "rpc")).toMatchObject({
      p_values: { type: "staff" },
    });
  });

  it("rejects an unknown type, a short name and a bad branch id", async () => {
    for (const patch of [
      { type: "admin" },
      { name: "R" },
      { branchIds: ["nope"] },
    ]) {
      const r = await savePerson({}, form({ ...fields, ...patch }));
      expect(r.ok).toBe(false);
    }
    expect(db.queries.filter((q) => used(q, "rpc"))).toHaveLength(0);
  });

  it("rejects a photo that is not an image", async () => {
    const r = await savePerson(
      {},
      form({
        ...fields,
        photo: new File(["<script>"], "p.jpg", { type: "image/jpeg" }),
      }),
    );
    expect(r.fieldErrors?.photo).toMatch(/Wrong file type/);
    expect(db.queries.filter((q) => used(q, "rpc"))).toHaveLength(0);
  });

  it("will not edit a person through the wrong list (type mismatch)", async () => {
    handler = () => ({ data: null });
    const r = await savePerson({}, form({ ...fields, id: ID, type: "staff" }));
    expect(r.error).toMatch(/no longer exists/);
    expect(db.queries.filter((q) => used(q, "rpc"))).toHaveLength(0);
  });

  it("edits in place and replaces the old photo", async () => {
    const old = "http://x/storage/v1/object/public/images/people/old.jpg";
    handler = (q) =>
      q.table === "doctors" && !used(q, "update")
        ? { data: { photo_url: old } }
        : { data: ID };
    const r = await savePerson(
      {},
      form({ ...fields, id: ID, photo: jpeg("new.jpg") }),
    );
    expect(r).toMatchObject({ ok: true });
    expect(db.remove).toHaveBeenCalledWith(["people/old.jpg"]);
    expect(
      argOf(
        db.queries.find((q) => used(q, "rpc"))!,
        "rpc",
      ),
    ).toMatchObject({ p_id: ID, p_related_ids: [BRANCH] });
    expect(
      db.queries.filter((q) => q.table === "doctor_branches"),
    ).toHaveLength(0);
  });
});
