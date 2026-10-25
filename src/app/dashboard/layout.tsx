// Admin area shell. Pages, the sidebar and route protection are built in Phase 3.
export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return <>{children}</>;
}
