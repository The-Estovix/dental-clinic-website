import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Website content",
  robots: { index: false, follow: false },
};

export default async function WebsiteContentPage() {
  await requireAdmin();
  return (
    <PlaceholderPage
      title="Website content"
      description="Hero, branches, services and testimonials."
      phase="Phase 4"
    />
  );
}
