import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const rpc = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser }, rpc }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));

const { adminGuard, assertAdmin, checkAdmin, requireAdmin } =
  await import("../admin");

const signedIn = { data: { user: { id: "u1", email: "a@b.co" } }, error: null };
const signedOut = { data: { user: null }, error: null };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("checkAdmin", () => {
  it("rejects a request with no session", async () => {
    getUser.mockResolvedValue(signedOut);
    expect(await checkAdmin()).toEqual({
      ok: false,
      reason: "unauthenticated",
    });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("rejects a signed-in user who is not an admin", async () => {
    getUser.mockResolvedValue(signedIn);
    rpc.mockResolvedValue({ data: false, error: null });
    expect(await checkAdmin()).toEqual({ ok: false, reason: "forbidden" });
  });

  it("rejects when the admin lookup fails", async () => {
    getUser.mockResolvedValue(signedIn);
    rpc.mockResolvedValue({ data: null, error: { message: "boom" } });
    expect(await checkAdmin()).toEqual({ ok: false, reason: "forbidden" });
  });

  it("accepts an admin", async () => {
    getUser.mockResolvedValue(signedIn);
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await checkAdmin()).toEqual({
      ok: true,
      userId: "u1",
      email: "a@b.co",
    });
  });
});

describe("requireAdmin", () => {
  it("redirects unauthenticated visitors to the sign-in page", async () => {
    getUser.mockResolvedValue(signedOut);
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/dashboard/login");
  });

  it("redirects non-admins with a forbidden flag", async () => {
    getUser.mockResolvedValue(signedIn);
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(requireAdmin()).rejects.toThrow(
      "REDIRECT:/dashboard/login?error=forbidden",
    );
  });
});

describe("assertAdmin", () => {
  it("throws for unauthenticated and non-admin callers", async () => {
    getUser.mockResolvedValue(signedOut);
    await expect(assertAdmin()).rejects.toThrow("Unauthorized");
    getUser.mockResolvedValue(signedIn);
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(assertAdmin()).rejects.toThrow("Forbidden");
  });
});

describe("adminGuard", () => {
  it("answers 401, 403 or null", async () => {
    getUser.mockResolvedValue(signedOut);
    expect((await adminGuard())?.status).toBe(401);
    getUser.mockResolvedValue(signedIn);
    rpc.mockResolvedValue({ data: false, error: null });
    expect((await adminGuard())?.status).toBe(403);
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await adminGuard()).toBeNull();
  });
});
