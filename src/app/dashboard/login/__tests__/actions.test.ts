// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const signInWithPassword = vi.fn();
const signOut = vi.fn();
const checkAdmin = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { signInWithPassword, signOut } }),
}));
vi.mock("@/lib/auth/admin", () => ({ checkAdmin }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));

const { login } = await import("../actions");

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
