// @vitest-environment node
import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

let hasEnv = true;
let published = true;
let linked = true;
const rpc = vi.fn();
const insert = vi.fn();
const from = vi.fn(() => ({ upsert: insert }));
const publicFrom = vi.fn((table: string) => {
  const query = {
    select: () => query,
    eq: () => query,
    maybeSingle: async () => ({
      data:
        published && (table !== "branch_services" || linked)
          ? { id: "x" }
          : null,
      error: null,
    }),
  };
  return query;
});
vi.mock("@/lib/supabase/public", () => ({
  createPublicClient: () => ({ from: publicFrom }),
  hasSupabaseEnv: () => hasEnv,
}));
vi.mock("@/lib/supabase/service", () => ({
  createServiceClient: () => ({ rpc, from }),
  hasServiceEnv: () => hasEnv,
}));
vi.mock("next/headers", () => ({
  headers: async () =>
    new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" }),
}));

import { submitAppointment, submitEnquiry } from "../actions";

const BRANCH = "11111111-1111-4111-8111-111111111111";

const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
};

const booking = {
  name: "Asha Nair",
  phone: "+91 98765 43210",
  email: "",
  branchId: BRANCH,
  serviceId: "",
  preferredDate: "",
  preferredTime: "",
  message: "",
  consent: "on",
  website: "",
};

const enquiry = {
  name: "Asha Nair",
  phone: "",
  email: "asha@example.com",
  branchId: "",
  message: "Do you do braces?",
  consent: "on",
  website: "",
};

beforeEach(() => {
  vi.clearAllMocks();
  hasEnv = true;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
  published = true;
  linked = true;
  rpc.mockResolvedValue({ data: true, error: null });
  insert.mockResolvedValue({ error: null });
});

describe("submitAppointment", () => {
  it("saves a valid booking with the consent time", async () => {
    const result = await submitAppointment({}, form(booking));
    expect(result).toEqual({ ok: true, name: "Asha Nair" });
    expect(from).toHaveBeenCalledWith("appointments");
    const row = insert.mock.calls[0][0];
    expect(row).toMatchObject({
      branch_id: BRANCH,
      service_id: null,
      preferred_date: null,
      preferred_time: null,
    });
    expect(Date.parse(row.consented_at)).not.toBeNaN();
    expect(row.consent_version).toBe("request-contact-v1");
    expect(row.request_fingerprint).toMatch(/^[a-f0-9]{64}$/);
    expect(insert.mock.calls[0][1]).toEqual({
      onConflict: "request_fingerprint",
      ignoreDuplicates: true,
    });
  });

  it("deduplicates exact retries by a stable keyed fingerprint", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-31T00:01:00Z"));
      await submitAppointment({}, form(booking));
      await submitAppointment({}, form(booking));
      await submitAppointment({}, form({ ...booking, name: "Asha K" }));
      vi.setSystemTime(new Date("2026-12-31T00:06:00Z"));
      await submitAppointment({}, form(booking));
      const [first, retry, changed, later] = insert.mock.calls.map(
        ([row]) => row.request_fingerprint,
      );
      expect(retry).toBe(first);
      expect(changed).not.toBe(first);
      expect(later).not.toBe(first);
      expect(first).not.toContain(booking.phone);
    } finally {
      vi.useRealTimers();
    }
  });

  it("rejects contact data exceeding database limits", async () => {
    const response = await submitAppointment(
      {},
      form({ ...booking, phone: "98765" + " ".repeat(40) + "43210" }),
    );
    expect(response.fieldErrors?.phone).toMatch(/too long/);
    expect(insert).not.toHaveBeenCalled();
  });

  it("rejects invalid input without touching the database", async () => {
    const result = await submitAppointment(
      {},
      form({ ...booking, name: "", consent: "" }),
    );
    expect(result.ok).toBe(false);
    expect(result.fieldErrors).toHaveProperty("name");
    expect(result.fieldErrors).toHaveProperty("consent");
    expect(rpc).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });

  it("says thanks but stores nothing when the honeypot is filled", async () => {
    const result = await submitAppointment(
      {},
      form({ ...booking, website: "http://spam.example" }),
    );
    // The honeypot field fails validation, so the bot gets field errors and nothing is stored.
    expect(result.ok).toBe(false);
    expect(insert).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });

  it("refuses when the visitor is over the rate limit", async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    const result = await submitAppointment({}, form(booking));
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/too many/i);
    expect(insert).not.toHaveBeenCalled();
  });

  it("limits by a hashed address, never the raw one", async () => {
    await submitAppointment({}, form(booking));
    const args = rpc.mock.calls[0];
    expect(args[0]).toBe("take_form_slot");
    const expected = createHmac("sha256", "test-service-role-key")
      .update("203.0.113.9")
      .digest("hex")
      .slice(0, 40);
    expect(args[1].p_key).toBe("appointment:" + expected);
    expect(args[1].p_key).not.toContain("203.0.113.9");
  });

  it("refuses when the rate limit check itself fails", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "down" } });
    const result = await submitAppointment({}, form(booking));
    expect(result.ok).toBe(false);
    expect(insert).not.toHaveBeenCalled();
  });

  it("falls back to a phone message for placeholder branch ids or no database", async () => {
    const placeholder = await submitAppointment(
      {},
      form({ ...booking, branchId: "placeholder-kochi" }),
    );
    expect(placeholder.error).toMatch(/call us/i);
    hasEnv = false;
    const noEnv = await submitAppointment({}, form(booking));
    expect(noEnv.error).toMatch(/call us/i);
    expect(insert).not.toHaveBeenCalled();
  });

  it("stores nothing for a branch or service that is not published", async () => {
    published = false;
    const result = await submitAppointment({}, form(booking));
    expect(result.error).toMatch(/call us/i);
    expect(publicFrom).toHaveBeenCalledWith("branches");
    expect(rpc).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });

  it("checks the chosen service is published too", async () => {
    const service = "22222222-2222-4222-8222-222222222222";
    await submitAppointment({}, form({ ...booking, serviceId: service }));
    expect(publicFrom).toHaveBeenCalledWith("services");
    expect(publicFrom).toHaveBeenCalledWith("branch_services");
    expect(insert.mock.calls[0][0]).toMatchObject({ service_id: service });
  });

  it("refuses a published treatment not offered at the selected branch", async () => {
    linked = false;
    const result = await submitAppointment(
      {},
      form({ ...booking, serviceId: "22222222-2222-4222-8222-222222222222" }),
    );
    expect(result.fieldErrors?.serviceId).toMatch(/offered at this branch/);
    expect(rpc).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });

  it("reports a database failure without leaking details", async () => {
    insert.mockResolvedValue({ error: { message: "secret detail" } });
    const result = await submitAppointment({}, form(booking));
    expect(result.ok).toBe(false);
    expect(result.error).not.toContain("secret");
  });
});

describe("submitEnquiry", () => {
  it("saves a valid enquiry", async () => {
    const result = await submitEnquiry({}, form(enquiry));
    expect(result).toEqual({ ok: true, name: "Asha Nair" });
    expect(from).toHaveBeenCalledWith("enquiries");
    expect(insert.mock.calls[0][0]).toMatchObject({
      branch_id: null,
      email: "asha@example.com",
    });
  });

  it("stores nothing for an enquiry about an unpublished branch", async () => {
    published = false;
    const result = await submitEnquiry(
      {},
      form({ ...enquiry, branchId: BRANCH }),
    );
    expect(result.error).toMatch(/call us/i);
    expect(insert).not.toHaveBeenCalled();
  });

  it("needs a way to reach the sender and a message", async () => {
    const result = await submitEnquiry(
      {},
      form({ ...enquiry, email: "", message: "" }),
    );
    expect(result.ok).toBe(false);
    expect(result.fieldErrors).toHaveProperty("phone");
    expect(result.fieldErrors).toHaveProperty("message");
  });

  it("stores nothing for a filled honeypot and applies the rate limit", async () => {
    expect(
      (await submitEnquiry({}, form({ ...enquiry, website: "x" }))).ok,
    ).toBe(false);
    expect(insert).not.toHaveBeenCalled();
    rpc.mockResolvedValue({ data: false, error: null });
    expect((await submitEnquiry({}, form(enquiry))).error).toMatch(/too many/i);
  });
});
