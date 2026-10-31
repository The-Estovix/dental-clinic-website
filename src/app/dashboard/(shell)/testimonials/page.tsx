import type { Metadata } from "next";
import { ManagedList } from "@/components/dashboard/cms/managed-list";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Testimonials",
  robots: { index: false, follow: false },
};

export default async function TestimonialsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("testimonials")
    .select("id, patient_name, text, rating, is_approved")
    .order("sort_order")
    .order("created_at");

  return (
    <ManagedList
      title="Testimonials"
      description="Patient testimonials. Only approved ones appear on the website."
      table="testimonials"
      basePath="/dashboard/testimonials"
      addLabel="Add testimonial"
      emptyTitle="No testimonials yet"
      emptyDescription="Add a testimonial once a patient has agreed to share it. The section stays hidden on the website until one is approved."
      labels={{
        on: "Hide",
        off: "Approve",
        badgeOn: "Approved",
        badgeOff: "Hidden",
      }}
      items={(data ?? []).map((t) => ({
        id: t.id,
        title: t.patient_name,
        subtitle: `${t.rating}/5 · ${t.text}`,
        visible: t.is_approved,
      }))}
    />
  );
}
