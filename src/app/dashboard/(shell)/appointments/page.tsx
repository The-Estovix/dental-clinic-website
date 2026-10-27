import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Appointments",
  robots: { index: false, follow: false },
};

export default async function AppointmentsPage() {
  await requireAdmin();
  return (
    <PlaceholderPage
      title="Appointments"
      description="Booking requests from the website."
      phase="Phase 6"
    />
  );
}
