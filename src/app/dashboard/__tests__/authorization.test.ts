// @vitest-environment node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
const rpc = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser },
    rpc,
    from: () => {
      throw new Error("data was queried before the admin check passed");
    },
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
  usePathname: () => "/dashboard",
}));

const SRC = fileURLToPath(new URL("../../..", import.meta.url));
const APP = join(SRC, "app");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}
const files = walk(APP).filter((f) => !f.includes(`${sep}__tests__${sep}`));
const rel = (f: string) => relative(SRC, f).split(sep).join("/");

type Entry = { default: (p: { children: null }) => Promise<unknown> };
// Found on disk, not listed by hand, so a new page cannot dodge the test.
const shellFiles = files.filter((f) =>
  /[\\/]\(shell\)[\\/](.*[\\/])?(page|layout)\.tsx$/.test(f),
);
const pages = shellFiles.filter((f) => f.endsWith(`page.tsx`));
const layouts = shellFiles.filter((f) => f.endsWith(`layout.tsx`));
const load = (f: string) => import(/* @vite-ignore */ f) as Promise<Entry>;

const signedOut = { data: { user: null }, error: null };
const signedIn = { data: { user: { id: "u1", email: "a@b.co" } }, error: null };

beforeEach(() => vi.clearAllMocks());

describe("every protected dashboard page and layout", () => {
  const entries = [...pages, ...layouts].map((f) => [rel(f), f] as const);

  it("finds the pages, so the tests below cannot pass on an empty list", () => {
    expect(pages.length).toBeGreaterThanOrEqual(8);
    expect(layouts).toHaveLength(1);
  });

  it.each(entries)("%s rejects unauthenticated requests", async (_n, f) => {
    getUser.mockResolvedValue(signedOut);
    const mod = await load(f);
    await expect(mod.default({ children: null })).rejects.toThrow(
      "REDIRECT:/dashboard/login",
    );
  });

  it.each(entries)("%s rejects non-admin users", async (_n, f) => {
    getUser.mockResolvedValue(signedIn);
    rpc.mockResolvedValue({ data: false, error: null });
    const mod = await load(f);
    await expect(mod.default({ children: null })).rejects.toThrow(
      "REDIRECT:/dashboard/login?error=forbidden",
    );
  });
});

describe("route handlers", () => {
  const routes = files.filter((f) => /[\\/]route\.ts$/.test(f));

  // Supabase email links are public by design; the code exchange is the credential.
  const PUBLIC_ROUTES = ["app/auth/callback/route.ts"];

  it("every route handler is guarded or explicitly public", () => {
    for (const f of routes) {
      if (PUBLIC_ROUTES.includes(rel(f))) continue;
      expect(
        readFileSync(f, "utf8"),
        `${rel(f)} must call adminGuard()`,
      ).toMatch(/await adminGuard\(\)/);
    }
  });

  it("keeps the public allow-list honest", () => {
    for (const p of PUBLIC_ROUTES) {
      expect(routes.map(rel)).toContain(p);
    }
  });
});

describe("server actions", () => {
  const actionFiles = files.filter((f) =>
    /^\s*["']use server["']/m.test(readFileSync(f, "utf8")),
  );

  // Sign-in and password flows run before a session exists, so they cannot require admin.
  // The booking and enquiry forms are for visitors; they only insert, within the RLS policies.
  const PUBLIC_ACTIONS = [
    "app/dashboard/login/actions.ts",
    "app/(public)/actions.ts",
  ];

  it("every action file asserts admin or is explicitly public", () => {
    for (const f of actionFiles) {
      if (PUBLIC_ACTIONS.includes(rel(f))) continue;
      expect(
        readFileSync(f, "utf8"),
        `${rel(f)} must call assertAdmin()`,
      ).toMatch(/await assertAdmin\(\)/);
    }
  });

  it("keeps the public allow-list honest", () => {
    for (const p of PUBLIC_ACTIONS) {
      expect(actionFiles.map(rel)).toContain(p);
    }
  });
});

describe("every dashboard page outside the shell", () => {
  it("is limited to the sign-in, forgot and reset pages", () => {
    const outside = files
      .filter((f) => /[\\/]page\.tsx$/.test(f))
      .map(rel)
      .filter((f) => f.startsWith("app/dashboard/") && !f.includes("/(shell)/"))
      .sort();
    expect(outside).toEqual([
      "app/dashboard/forgot-password/page.tsx",
      "app/dashboard/login/page.tsx",
      "app/dashboard/reset-password/page.tsx",
    ]);
  });
});
