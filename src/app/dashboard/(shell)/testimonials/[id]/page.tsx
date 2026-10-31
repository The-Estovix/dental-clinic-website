import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { PageHeader } from "@/components/dashboard/page-header";
import { TestimonialForm } from "@/components/dashboard/cms/testimonial-form";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit testimonial",
  robots: { index: false, follow: false },
};

export default async function EditTestimonialPage(
  props: PageProps<"/dashboard/testimonials/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const { data: t } = await supabase
    .from("testimonials")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!t) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`Edit testimonial from ${t.patient_name}`} />
      <TestimonialForm
        saved={{
          id: t.id,
          patientName: t.patient_name,
          text: t.text,
          rating: String(t.rating),
          source: t.source,
          isApproved: t.is_approved,
        }}
      />
    </div>
  );
}
