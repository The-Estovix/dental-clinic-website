import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site/seo";
import { About } from "@/components/home/about";
import { BranchesSection } from "@/components/home/branches-section";
import { ClinicHighlights } from "@/components/home/clinic-highlights";
import { Doctors } from "@/components/home/doctors";
import { EnquiryForm } from "@/components/home/enquiry-form";
import { Gallery } from "@/components/home/gallery";
import { Hero } from "@/components/home/hero";
import { HelpSelector } from "@/components/home/help-selector";
import { Highlights } from "@/components/home/highlights";
import { Testimonials } from "@/components/home/testimonials";
import { Treatments } from "@/components/home/treatments";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { getSiteData } from "@/lib/site/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  return pageMetadata(settings, {
    path: "/",
    title: settings.seo.title || settings.clinicName,
    description:
      settings.seo.description || settings.hero.description || settings.tagline,
  });
}

export default async function Home() {
  const {
    settings,
    branches,
    services,
    servicesByBranch,
    doctors,
    media,
    testimonials,
  } = await getSiteData();

  return (
    <main id="main" className="flex-1">
      <Hero hero={settings.hero} />
      <Highlights highlights={settings.highlights} />
      <HelpSelector />
      <ClinicHighlights features={settings.clinicFeatures} />
      <About about={settings.about} />
      <WhyChooseUs
        clinicName={settings.clinicName}
        points={settings.whyChoosePoints}
      />
      <Treatments services={services} />
      <BranchesSection
        branches={branches}
        servicesByBranch={servicesByBranch}
      />
      <Doctors doctors={doctors} branches={branches} />
      <Gallery items={media} />
      <Testimonials items={testimonials} />
      <EnquiryForm
        branches={branches}
        whatsappNumber={settings.whatsappNumber}
        email={settings.email}
      />
    </main>
  );
}
