import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  await requireAdmin();
  return (
    <PlaceholderPage
      title="Settings"
      description="Clinic name, contact details and site-wide options."
      phase="Phase 4"
    />
  );
}
