import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { About } from "@/components/home/about";
import { BranchesSection } from "@/components/home/branches-section";
import { Doctors } from "@/components/home/doctors";
import { Gallery } from "@/components/home/gallery";
import { Hero } from "@/components/home/hero";
import { ClinicHighlights } from "@/components/home/clinic-highlights";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { Highlights } from "@/components/home/highlights";
import { Testimonials } from "@/components/home/testimonials";
import { Treatments } from "@/components/home/treatments";
import { buttonStyles } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/admin";
import {
  toBranch,
  toDoctor,
  toMedia,
  toService,
  toSettings,
  toTestimonial,
} from "@/lib/cms/mappers";
import {
  buildPreview,
  countDrafts,
  type PreviewInput,
  type PreviewView,
} from "@/lib/cms/preview";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

export default async function PreviewPage(
  props: PageProps<"/dashboard/preview">,
) {
  await requireAdmin();
  const { view: rawView } = await props.searchParams;
  const view: PreviewView = rawView === "live" ? "live" : "all";

  const supabase = await createClient();
  const [
    { data: settings },
    { data: branches },
    { data: services },
    { data: doctors },
    { data: media },
    { data: testimonials },
    { data: branchServices },
    { data: doctorBranches },
  ] = await Promise.all([
    supabase.from("website_settings").select("*").maybeSingle(),
    supabase.from("branches").select("*"),
    supabase.from("services").select("*"),
    supabase.from("doctors").select("*"),
    supabase.from("website_media").select("*"),
    supabase.from("testimonials").select("*"),
    supabase.from("branch_services").select("*"),
    supabase.from("doctor_branches").select("*"),
  ]);

  if (!settings) {
    return (
      <EmptyState
        title="Website settings are missing"
        description="Run the database seed to create them."
      />
    );
  }

  const input: PreviewInput = {
    branches: (branches ?? []).map(toBranch),
    services: (services ?? []).map(toService),
    doctors: (doctors ?? []).map((d) =>
      toDoctor(
        d,
        (doctorBranches ?? [])
          .filter((l) => l.doctor_id === d.id)
          .map((l) => l.branch_id),
      ),
    ),
    media: (media ?? []).map(toMedia),
    testimonials: (testimonials ?? []).map(toTestimonial),
    branchServices: (branchServices ?? []).map((l) => ({
      branchId: l.branch_id,
      serviceId: l.service_id,
    })),
  };
  const page = buildPreview(input, view);
  const drafts = countDrafts(input);
  const draftTotal = Object.values(drafts).reduce((a, b) => a + b, 0);
  const site = toSettings(settings);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Preview"
        description="How the homepage sections look with your saved content. This is a preview inside the dashboard; visitors see the live site."
        actions={
          <div className="flex gap-2" role="group" aria-label="Preview mode">
            <Link
              href="/dashboard/preview"
              aria-current={view === "all" ? "true" : undefined}
              className={buttonStyles({
                variant: view === "all" ? "primary" : "outline",
              })}
            >
              With drafts
            </Link>
            <Link
              href="/dashboard/preview?view=live"
              aria-current={view === "live" ? "true" : undefined}
              className={buttonStyles({
                variant: view === "live" ? "primary" : "outline",
              })}
            >
              Published only
            </Link>
          </div>
        }
      />

      <p
        role="status"
        className="rounded-card border border-line bg-surface p-4 text-sm"
      >
        {view === "all"
          ? draftTotal > 0
            ? `Showing drafts too. ${draftTotal} item${draftTotal === 1 ? " is" : "s are"} not visible to visitors yet (${drafts.branches} branches, ${drafts.treatments} treatments, ${drafts.doctors} doctors, ${drafts.gallery} gallery items, ${drafts.testimonials} testimonials).`
            : "Showing drafts too. Everything is published."
          : "Showing only what visitors can see: published items and approved testimonials."}
      </p>

      <div
        role="region"
        aria-label="Homepage preview"
        className="overflow-hidden rounded-card border border-line bg-cloud"
      >
        <Hero hero={site.hero} />
        <Highlights highlights={site.highlights} />
        <ClinicHighlights features={site.clinicFeatures} />
        <About about={site.about} />
        <WhyChooseUs
          clinicName={site.clinicName}
          points={site.whyChoosePoints}
        />
        <Treatments services={page.services} />
        <BranchesSection
          branches={page.branches}
          servicesByBranch={page.servicesByBranch}
        />
        <Doctors doctors={page.doctors} branches={page.branches} />
        <Gallery items={page.media} />
        <Testimonials items={page.testimonials} />
      </div>
    </div>
  );
}
