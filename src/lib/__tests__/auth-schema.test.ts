import { describe, expect, it } from "vitest";
import {
  loginSchema,
  newPasswordSchema,
  safeDashboardPath,
} from "../auth-schema";

describe("loginSchema", () => {
  it("trims and lowercases the email", () => {
    const result = loginSchema.parse({
      email: "  Owner@Clinic.COM ",
      password: "x",
    });
    expect(result.email).toBe("owner@clinic.com");
  });

  it("rejects a bad email or empty password", () => {
    expect(
      loginSchema.safeParse({ email: "nope", password: "x" }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: "a@b.co", password: "" }).success,
    ).toBe(false);
  });
});

describe("newPasswordSchema", () => {
  it("requires 10 characters and a matching confirmation", () => {
    expect(
      newPasswordSchema.safeParse({ password: "short", confirm: "short" })
        .success,
    ).toBe(false);
    expect(
      newPasswordSchema.safeParse({
        password: "long-enough-1",
        confirm: "different-1",
      }).success,
    ).toBe(false);
    expect(
      newPasswordSchema.safeParse({
        password: "long-enough-1",
        confirm: "long-enough-1",
      }).success,
    ).toBe(true);
  });
});

describe("safeDashboardPath", () => {
  it("keeps dashboard paths and rejects everything else", () => {
    expect(safeDashboardPath("/dashboard/doctors")).toBe("/dashboard/doctors");
    expect(safeDashboardPath("https://evil.example")).toBe("/dashboard");
    expect(safeDashboardPath("//evil.example")).toBe("/dashboard");
    expect(safeDashboardPath("/other")).toBe("/dashboard");
    expect(safeDashboardPath(null)).toBe("/dashboard");
  });
});
