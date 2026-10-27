/** Dashboard pages that must stay reachable without a session. */
export const PUBLIC_DASHBOARD_PATHS = [
  "/dashboard/login",
  "/dashboard/forgot-password",
  "/dashboard/reset-password",
] as const;

export function isPublicDashboardPath(pathname: string) {
  return PUBLIC_DASHBOARD_PATHS.some(
    (p) => pathname === p || pathname === `${p}/`,
  );
}
