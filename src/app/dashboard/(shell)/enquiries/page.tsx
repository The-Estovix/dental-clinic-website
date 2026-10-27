import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Enquiries",
  robots: { index: false, follow: false },
};

export default async function EnquiriesPage() {
  await requireAdmin();
  return (
    <PlaceholderPage
      title="Enquiries"
      description="Messages sent through the contact form."
      phase="Phase 6"
    />
  );
}
