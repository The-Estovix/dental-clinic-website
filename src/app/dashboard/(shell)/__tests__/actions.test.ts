// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const assertAdmin = vi.fn();
vi.mock("@/lib/auth/admin", () => ({ assertAdmin: () => assertAdmin() }));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  updateTag: vi.fn(),
}));

const calls: { table: string; op: string; arg?: unknown; id?: string }[] = [];
let selectResult: unknown = null;
let writeError: unknown = null;
const remove = vi.fn().mockResolvedValue({ error: null });
const rpc = vi.fn(async () => ({
  data: !writeError,
  error: writeError,
}));

function builder(table: string) {
  let op = "";
  let arg: unknown;
  const b: Record<string, unknown> = {
    update: (a: unknown) => ((op = "update"), (arg = a), b),
    delete: () => ((op = "delete"), b),
    select: () => ((op = "select"), b),
    eq: (_c: string, id: string) => {
      if (op === "select") return b;
      calls.push({ table, op, arg, id });
      return Promise.resolve({ error: writeError });
    },
    maybeSingle: () => Promise.resolve({ data: selectResult }),
  };
  return b;
}
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: builder,
    rpc,
    storage: { from: () => ({ remove }) },
  }),
}));

import { deleteRow, reorderRows, setVisibility } from "../actions";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://x");
  vi.clearAllMocks();
  calls.length = 0;
  selectResult = null;
  writeError = null;
  assertAdmin.mockResolvedValue({ ok: true });
});

afterEach(() => vi.unstubAllEnvs());

describe("shared actions", () => {
  it.each([
    ["setVisibility", () => setVisibility("branches", A, true)],
    ["deleteRow", () => deleteRow("branches", A)],
    ["reorderRows", () => reorderRows("branches", [A])],
  ])("%s stops when the admin check fails", async (_n, run) => {
    assertAdmin.mockRejectedValue(new Error("Unauthorized"));
    await expect(run()).rejects.toThrow("Unauthorized");
    expect(calls).toHaveLength(0);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("refuses tables outside the managed list and bad ids", async () => {
    expect(await setVisibility("admins", A, true)).toMatchObject({ ok: false });
    expect(await deleteRow("appointments", A)).toMatchObject({ ok: false });
    expect(await setVisibility("branches", "nope", true)).toMatchObject({
      ok: false,
    });
    expect(await reorderRows("branches", [A, A])).toMatchObject({ ok: false });
    expect(calls).toHaveLength(0);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("publishes and hides, using is_approved for testimonials", async () => {
    await setVisibility("services", A, true);
    await setVisibility("testimonials", B, false);
    expect(calls).toEqual([
      { table: "services", op: "update", arg: { is_published: true }, id: A },
      {
        table: "testimonials",
        op: "update",
        arg: { is_approved: false },
        id: B,
      },
    ]);
  });

  it("saves the new order as sort_order 0, 1, 2…", async () => {
    expect(await reorderRows("doctors", [B, A])).toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledExactlyOnceWith("reorder_content", {
      p_table: "doctors",
      p_ids: [B, A],
    });
    expect(calls).toHaveLength(0);
  });

  it("reports a failed write", async () => {
    writeError = { message: "boom" };
    expect(await reorderRows("doctors", [A])).toMatchObject({ ok: false });
  });

  it("deletes the row and the files we hosted for it", async () => {
    selectResult = {
      photo_urls: [
        "http://x/storage/v1/object/public/images/b/1.jpg",
        "https://other.example/2.jpg",
      ],
    };
    expect(await deleteRow("branches", A)).toEqual({ ok: true });
    expect(calls).toEqual([
      { table: "branches", op: "delete", arg: undefined, id: A },
    ]);
    expect(remove).toHaveBeenCalledWith(["b/1.jpg"]);
  });
});
