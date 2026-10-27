import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPublicDashboardPath } from "@/lib/auth/routes";
import { getSupabaseEnv } from "./env";

/**
 * Refreshes the auth session cookies and, as an optimistic check only, sends visitors
 * without a session away from protected dashboard pages. The real authorization is
 * requireAdmin() / assertAdmin() / adminGuard() next to the data.
 */
export async function updateSession(request: NextRequest) {
  const { url, publishableKey } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Validates the token and rewrites the cookies when it has expired.
  const { data } = await supabase.auth.getClaims();

  const { pathname } = request.nextUrl;
  const needsSession =
    pathname.startsWith("/dashboard") && !isPublicDashboardPath(pathname);
  if (needsSession && !data?.claims) {
    const login = request.nextUrl.clone();
    login.pathname = "/dashboard/login";
    login.search = "";
    return NextResponse.redirect(login);
  }
  return response;
}
