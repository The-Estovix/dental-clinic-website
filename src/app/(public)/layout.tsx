import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { SplashScreen } from "@/components/site/splash-screen";
import { StickyContactBar } from "@/components/site/sticky-contact-bar";
import { telHref, whatsappHref } from "@/data";
import { getSiteData } from "@/lib/site/queries";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const { settings, branches } = await getSiteData();
  const primaryPhone = branches[0]?.phones[0];

  return (
    <div className="flex flex-1 flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-cloud"
      >
        Skip to content
      </a>
      <SplashScreen
        clinicName={settings.clinicName}
        logoUrl={settings.logoUrl}
      />
      <Navbar clinicName={settings.clinicName} logoUrl={settings.logoUrl} />
      {children}
      <Footer settings={settings} branches={branches} />
      {primaryPhone && (
        <StickyContactBar
          phone={telHref(primaryPhone)}
          whatsapp={whatsappHref(settings.whatsappNumber)}
        />
      )}
    </div>
  );
}
