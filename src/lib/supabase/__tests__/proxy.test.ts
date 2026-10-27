// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getClaims = vi.fn();
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getClaims } }),
}));

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-key";
  getClaims.mockReset();
});

async function run(path: string) {
  const { updateSession } = await import("../proxy");
  return updateSession(new NextRequest(`http://localhost:3000${path}`));
}

describe("updateSession", () => {
  it.each([
    "/dashboard",
    "/dashboard/doctors",
    "/dashboard/settings/deep/path",
  ])("redirects %s to sign-in without a session", async (path) => {
    getClaims.mockResolvedValue({ data: null });
    const res = await run(path);
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location")!).pathname).toBe(
      "/dashboard/login",
    );
  });

  it.each([
    "/dashboard/login",
    "/dashboard/forgot-password",
    "/dashboard/reset-password",
  ])("lets %s through without a session", async (path) => {
    getClaims.mockResolvedValue({ data: null });
    const res = await run(path);
    expect(res.headers.get("location")).toBeNull();
  });

  it("lets a signed-in request through", async () => {
    getClaims.mockResolvedValue({ data: { claims: { sub: "u1" } } });
    const res = await run("/dashboard/doctors");
    expect(res.headers.get("location")).toBeNull();
  });
});
