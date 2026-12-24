import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentForm } from "@/components/home/appointment-form";
import { pageMetadata } from "@/lib/site/seo";
import { getSiteData } from "@/lib/site/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  return pageMetadata(settings, {
    path: "/book-appointment",
    title: `Book an appointment | ${settings.clinicName}`,
    description:
      "Request a dental appointment at the branch that suits you. We will confirm by phone.",
  });
}

export default async function BookAppointmentPage() {
  const { settings, branches, services } = await getSiteData();

  return (
    <main id="main" className="flex-1">
      {/* The form reads the link's choices on the client, which keeps this page static. */}
      <Suspense>
        <AppointmentForm
          branches={branches}
          services={services}
          whatsappNumber={settings.whatsappNumber}
        />
      </Suspense>
    </main>
  );
}
