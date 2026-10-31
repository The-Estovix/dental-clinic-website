import { About } from "@/components/home/about";
import { AppointmentForm } from "@/components/home/appointment-form";
import { BranchesSection } from "@/components/home/branches-section";
import { Doctors } from "@/components/home/doctors";
import { EnquiryForm } from "@/components/home/enquiry-form";
import { Gallery } from "@/components/home/gallery";
import { Hero } from "@/components/home/hero";
import { Highlights } from "@/components/home/highlights";
import { Testimonials } from "@/components/home/testimonials";
import { Treatments } from "@/components/home/treatments";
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
      <About about={settings.about} />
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
