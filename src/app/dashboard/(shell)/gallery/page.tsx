import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Gallery",
  robots: { index: false, follow: false },
};

export default async function GalleryPage() {
  await requireAdmin();
  return (
    <PlaceholderPage
      title="Gallery"
      description="Photos and videos shown on the website."
      phase="Phase 4"
    />
  );
}
