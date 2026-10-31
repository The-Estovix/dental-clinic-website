import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  TestimonialForm,
  emptyTestimonial,
} from "@/components/dashboard/cms/testimonial-form";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Add testimonial",
  robots: { index: false, follow: false },
};

export default async function NewTestimonialPage() {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Add testimonial" />
      <TestimonialForm saved={emptyTestimonial} />
    </div>
  );
}
