// @vitest-environment node
import { describe, expect, it } from "vitest";
import nextConfig, {
  contentSecurityPolicy,
  securityHeaders,
} from "../../../next.config";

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

  it("restricts executables while supporting known embed and project origins", () => {
    const csp = contentSecurityPolicy("https://project.supabase.co");
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).toContain(
      "connect-src 'self' https://project.supabase.co wss://project.supabase.co https://project.storage.supabase.co",
    );
    expect(csp).toContain(
      "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com",
    );
    expect(contentSecurityPolicy("http://127.0.0.1:54321", true)).toContain(
      "'unsafe-eval'",
    );
    expect(contentSecurityPolicy("http://127.0.0.1:54321", true)).toContain(
      "http://127.0.0.1:54321",
    );
    expect(contentSecurityPolicy("javascript:alert(1)")).not.toContain(
      "javascript:",
    );
  });

  it("sets the usual hardening headers", () => {
    expect(header("X-Content-Type-Options")).toBe("nosniff");
    expect(header("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(header("Strict-Transport-Security")).toMatch(/max-age=\d+/);
    expect(header("Permissions-Policy")).toContain("camera=()");
  });
});
