import { Footer } from "@/components/site/footer";
import { visibleNavLinks } from "@/components/site/nav-links";
import { Navbar } from "@/components/site/navbar";
import { StickyContactBar } from "@/components/site/sticky-contact-bar";
import { telHref, whatsappHref } from "@/data";
import { getSiteData } from "@/lib/site/queries";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const { settings, branches, services, doctors, media } = await getSiteData();
  const links = visibleNavLinks({
    about: Boolean(settings.about.heading || settings.about.paragraphs.length),
    treatments: services.length > 0,
    doctors: doctors.length > 0,
    gallery: media.length > 0,
  });
  const primaryPhone = branches
    .flatMap((branch) => branch.phones)
    .find(Boolean);

  return (
    <div className="flex flex-1 flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-cloud"
      >
        Skip to content
      </a>
      <Navbar
        clinicName={settings.clinicName}
        logoUrl={settings.logoUrl}
        links={links}
      />
      {children}
      <Footer settings={settings} branches={branches} links={links} />
      <StickyContactBar
        phone={primaryPhone ? telHref(primaryPhone) : undefined}
        whatsapp={
          settings.whatsappNumber
            ? whatsappHref(settings.whatsappNumber)
            : undefined
        }
      />
    </div>
  );
}
