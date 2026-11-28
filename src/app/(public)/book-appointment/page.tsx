import type { Metadata } from "next";
import { AppointmentForm } from "@/components/home/appointment-form";
import { getSiteData } from "@/lib/site/queries";

export const metadata: Metadata = {
  title: "Book an appointment",
  description:
    "Request a dental appointment at the branch that suits you. We will confirm by phone.",
};

export default async function BookAppointmentPage() {
  const { branches, services } = await getSiteData();

  return (
    <main id="main" className="flex-1">
      <AppointmentForm branches={branches} services={services} />
    </main>
  );
}
