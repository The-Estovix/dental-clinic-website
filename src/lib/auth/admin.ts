import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminCheck =
  | { ok: true; userId: string; email: string | undefined }
  | { ok: false; reason: "unauthenticated" | "forbidden" };

/**
 * The one admin check. Every dashboard page, route handler and server action goes through it.
 * Uses getUser(), which validates the session with Supabase, then public.is_admin(),
 * the same function the RLS policies use, so the app and the database agree.
 */
export async function checkAdmin(): Promise<AdminCheck> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { ok: false, reason: "unauthenticated" };

  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) return { ok: false, reason: "forbidden" };

  return { ok: true, userId: data.user.id, email: data.user.email };
}

/** For pages and layouts: sends visitors who are not admins to the sign-in page. */
export async function requireAdmin() {
  const check = await checkAdmin();
  if (!check.ok) {
    redirect(
      check.reason === "forbidden"
        ? "/dashboard/login?error=forbidden"
        : "/dashboard/login",
    );
  }
  return check;
}

/** For server actions: throws instead of redirecting so a rejected call never runs. */
export async function assertAdmin() {
  const check = await checkAdmin();
  if (!check.ok) {
    throw new Error(
      check.reason === "forbidden" ? "Forbidden" : "Unauthorized",
    );
  }
  return check;
}

/** For route handlers: returns a 401 or 403 Response to send back, or null when allowed. */
export async function adminGuard(): Promise<Response | null> {
  const check = await checkAdmin();
  if (check.ok) return null;
  return check.reason === "forbidden"
    ? Response.json({ error: "Forbidden" }, { status: 403 })
    : Response.json({ error: "Unauthorized" }, { status: 401 });
}
