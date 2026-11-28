// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  argOf,
  createFakeDb,
  used,
  type Query,
} from "@/lib/cms/__tests__/fake-db";

const assertAdmin = vi.fn();
vi.mock("@/lib/auth/admin", () => ({ assertAdmin: () => assertAdmin() }));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  updateTag: vi.fn(),
}));

let db: ReturnType<typeof createFakeDb>;
let handler: (q: Query) => { data?: unknown; error?: unknown } | undefined;
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => db.client,
}));

import { updateAppointment } from "../appointments/actions";
import { updateEnquiry } from "../enquiries/actions";

const ID = "77777777-7777-4777-8777-777777777777";

const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
};

beforeEach(() => {
  vi.clearAllMocks();
  assertAdmin.mockResolvedValue({ ok: true });
  handler = (q) => (used(q, "update") ? { data: { id: ID } } : { data: null });
  db = createFakeDb((q) => handler(q));
});

describe("updateAppointment", () => {
  const fields = { id: ID, status: "confirmed", internalNotes: "Called" };

  it("requires an admin", async () => {
    assertAdmin.mockRejectedValue(new Error("Forbidden"));
    await expect(updateAppointment({}, form(fields))).rejects.toThrow(
      "Forbidden",
    );
    expect(db.queries).toHaveLength(0);
  });

  it("saves the status and notes", async () => {
    const state = await updateAppointment({}, form(fields));
    expect(state.ok).toBe(true);
    expect(argOf(db.writes("appointments", "update")[0], "update")).toEqual({
      status: "confirmed",
      internal_notes: "Called",
    });
  });

  it("hands the saved values back so the form does not snap to the old status", async () => {
    const state = await updateAppointment({}, form(fields));
    expect(state.values).toMatchObject({
      status: "confirmed",
      internalNotes: "Called",
    });
  });

  it("rejects an unknown status and a bad id without writing", async () => {
    const bad = await updateAppointment(
      {},
      form({ ...fields, status: "replied" }),
    );
    expect(bad.ok).toBe(false);
    expect(bad.fieldErrors).toHaveProperty("status");
    const badId = await updateAppointment({}, form({ ...fields, id: "nope" }));
    expect(badId.ok).toBe(false);
    expect(db.queries).toHaveLength(0);
  });

  it("says so when the appointment is gone", async () => {
    handler = () => ({ data: null });
    const state = await updateAppointment({}, form(fields));
    expect(state.error).toMatch(/no longer exists/);
  });

  it("reports a database error and keeps what was typed", async () => {
    handler = () => ({ error: { message: "boom" } });
    const state = await updateAppointment({}, form(fields));
    expect(state.ok).toBe(false);
    expect(state.values?.internalNotes).toBe("Called");
  });
});

describe("updateEnquiry", () => {
  it("requires an admin", async () => {
    assertAdmin.mockRejectedValue(new Error("Unauthorized"));
    await expect(
      updateEnquiry({}, form({ id: ID, status: "replied" })),
    ).rejects.toThrow("Unauthorized");
    expect(db.queries).toHaveLength(0);
  });

  it("saves a status and rejects appointment-only ones", async () => {
    const ok = await updateEnquiry({}, form({ id: ID, status: "replied" }));
    expect(ok.ok).toBe(true);
    expect(argOf(db.writes("enquiries", "update")[0], "update")).toEqual({
      status: "replied",
    });
    expect(ok.values?.status).toBe("replied");
    const bad = await updateEnquiry({}, form({ id: ID, status: "confirmed" }));
    expect(bad.ok).toBe(false);
  });
});
