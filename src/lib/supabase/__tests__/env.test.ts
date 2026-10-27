import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabaseEnv } from "../env";

describe("getSupabaseEnv", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("returns the url and publishable key", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
    expect(getSupabaseEnv()).toEqual({
      url: "http://127.0.0.1:54321",
      publishableKey: "key",
    });
  });

  it("throws when a variable is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    expect(() => getSupabaseEnv()).toThrow(/Missing NEXT_PUBLIC_SUPABASE_URL/);
  });
});
