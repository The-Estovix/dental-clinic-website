import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Admin area shell. Pages, the sidebar and route protection are built in Phase 3.
export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return <>{children}</>;
}
