import { describe, expect, it } from "vitest";
import { todayISO, validateAppointment } from "../appointment-schema";

const valid = {
  name: "Asha Nair",
  phone: "+91 98765 43210",
  email: "",
  branchId: "placeholder-kochi",
  serviceId: "",
  preferredDate: "",
  preferredTime: "",
  message: "",
  consent: "on",
  website: "",
};

describe("validateAppointment", () => {
  it("accepts a minimal valid request", () => {
    expect(validateAppointment(valid).ok).toBe(true);
  });

  it("requires name, phone and branch", () => {
    const result = validateAppointment({
      ...valid,
      name: "",
      phone: "",
      branchId: "",
    });
    expect(result).toMatchObject({
      ok: false,
      errors: {
        name: "Enter your full name",
        phone: expect.stringContaining("valid phone"),
        branchId: "Choose a branch",
      },
    });
  });

  it("rejects phone numbers with letters or the wrong length", () => {
    expect(validateAppointment({ ...valid, phone: "98765abc10" }).ok).toBe(
      false,
    );
    expect(validateAppointment({ ...valid, phone: "12345" }).ok).toBe(false);
    expect(validateAppointment({ ...valid, phone: "9876543210" }).ok).toBe(
      true,
    );
  });

  it("validates optional email only when given", () => {
    expect(validateAppointment({ ...valid, email: "nope" }).ok).toBe(false);
    expect(validateAppointment({ ...valid, email: "a@b.in" }).ok).toBe(true);
  });

  it("rejects a date in the past but accepts today", () => {
    expect(
      validateAppointment({ ...valid, preferredDate: "2000-01-01" }).ok,
    ).toBe(false);
    expect(
      validateAppointment({ ...valid, preferredDate: todayISO() }).ok,
    ).toBe(true);
  });

  it("rejects a filled honeypot and an unknown time slot", () => {
    expect(validateAppointment({ ...valid, website: "spam" }).ok).toBe(false);
    expect(
      validateAppointment({ ...valid, preferredTime: "midnight" }).ok,
    ).toBe(false);
  });

  it("limits the message length", () => {
    expect(validateAppointment({ ...valid, message: "x".repeat(501) }).ok).toBe(
      false,
    );
  });
});

it("uses the clinic's calendar date on UTC rollover", () => {
  expect(todayISO(new Date("2026-12-24T18:29:59Z"))).toBe("2026-12-24");
  expect(todayISO(new Date("2026-12-24T18:30:00Z"))).toBe("2026-12-25");
});
it("rejects malformed and impossible future dates", () => {
  for (const preferredDate of ["zzz", "2099-02-30", "2099-13-01", "2099-1-1"]) {
    expect(validateAppointment({ ...valid, preferredDate }).ok).toBe(false);
  }
});
