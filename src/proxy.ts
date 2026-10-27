import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only the admin area and the auth callback use a session; the public site stays static.
export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
};
