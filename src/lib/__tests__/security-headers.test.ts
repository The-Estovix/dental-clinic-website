// @vitest-environment node
import { describe, expect, it } from "vitest";
import nextConfig, { securityHeaders } from "../../../next.config";

const header = (key: string) =>
  securityHeaders.find((h) => h.key === key)?.value ?? "";

describe("security headers", () => {
  it("applies to every route", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toEqual([{ source: "/:path*", headers: securityHeaders }]);
  });

  it("blocks framing, plugins, base-tag injection and cross-site form posts", () => {
    const csp = header("Content-Security-Policy");
    for (const part of [
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ]) {
      expect(csp).toContain(part);
    }
    expect(header("X-Frame-Options")).toBe("DENY");
  });

  it("sets the usual hardening headers", () => {
    expect(header("X-Content-Type-Options")).toBe("nosniff");
    expect(header("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(header("Strict-Transport-Security")).toMatch(/max-age=\d+/);
    expect(header("Permissions-Policy")).toContain("camera=()");
  });
});
