import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Doctors",
  robots: { index: false, follow: false },
};

export default async function DoctorsPage() {
  await requireAdmin();
  return (
    <PlaceholderPage
      title="Doctors"
      description="Profiles, photos and branch assignment."
      phase="Phase 4"
    />
  );
}
