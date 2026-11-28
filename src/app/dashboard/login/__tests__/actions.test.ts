// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const signInWithPassword = vi.fn();
const signOut = vi.fn();
const resetPasswordForEmail = vi.fn();
const checkAdmin = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { signInWithPassword, signOut, resetPasswordForEmail },
  }),
}));
vi.mock("@/lib/auth/admin", () => ({ checkAdmin }));
vi.mock("next/headers", () => ({
  headers: async () =>
    new Headers({ host: "evil.example", "x-forwarded-proto": "https" }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));

const { login, requestPasswordReset } = await import("../actions");

function form(email: string, password: string) {
  const fd = new FormData();
  fd.set("email", email);
  fd.set("password", password);
  return fd;
}

beforeEach(() => vi.clearAllMocks());

describe("login", () => {
  it("rejects empty input without calling Supabase", async () => {
    const result = await login({}, form("", ""));
    expect(result.error).toBeTruthy();
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("gives one message for a wrong password", async () => {
    signInWithPassword.mockResolvedValue({ error: { message: "bad" } });
    expect(await login({}, form("a@b.co", "wrong"))).toEqual({
      error: "Incorrect email or password.",
    });
  });

  it("signs out a valid account that is not an admin", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    checkAdmin.mockResolvedValue({ ok: false, reason: "forbidden" });
    const result = await login({}, form("a@b.co", "right-pass-1"));
    expect(result.error).toBe("This account does not have dashboard access.");
    expect(signOut).toHaveBeenCalledOnce();
  });

  it("sends an admin to the dashboard", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    checkAdmin.mockResolvedValue({ ok: true, userId: "u1", email: "a@b.co" });
    await expect(login({}, form("a@b.co", "right-pass-1"))).rejects.toThrow(
      "REDIRECT:/dashboard",
    );
  });
});

describe("requestPasswordReset", () => {
  const send = () => {
    const fd = new FormData();
    fd.set("email", "owner@clinic.test");
    return requestPasswordReset({}, fd);
  };

  afterEach(() => vi.unstubAllEnvs());

  it("builds the link from the configured site URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://clinic.test");
    await send();
    expect(resetPasswordForEmail).toHaveBeenCalledWith("owner@clinic.test", {
      redirectTo:
        "https://clinic.test/auth/callback?next=/dashboard/reset-password",
    });
  });

  it("never trusts the Host header in production", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await send();
    expect(resetPasswordForEmail).not.toHaveBeenCalled();
    // No false "a link is on its way": the owner is told the reset is not set up.
    expect(result.message).toBeUndefined();
    expect(result.error).toMatch(/not set up/);
  });
});
