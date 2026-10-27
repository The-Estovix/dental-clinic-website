import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Staff",
  robots: { index: false, follow: false },
};

export default async function StaffPage() {
  await requireAdmin();
  return (
    <PlaceholderPage
      title="Staff"
      description="Team members, photos and branch assignment."
      phase="Phase 4"
    />
  );
}
