import { About } from "@/components/home/about";
import { AppointmentForm } from "@/components/home/appointment-form";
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
      <ClinicHighlights />
      <About about={settings.about} />
      <WhyChooseUs />
      <Treatments services={services} />
      <BranchesSection
        branches={branches}
        servicesByBranch={servicesByBranch}
      />
      <Doctors doctors={doctors} branches={branches} />
      <Gallery items={media} />
      <Testimonials items={testimonials} />
      <AppointmentForm branches={branches} services={services} />
      <EnquiryForm branches={branches} />
    </main>
  );
}
