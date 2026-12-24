import type { Metadata } from "next";
import { AppointmentForm } from "@/components/home/appointment-form";
import { todayISO } from "@/lib/appointment-schema";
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

// Resolve link choices on the server so the first HTML includes the actual form and
// selected branch details, rather than shifting the footer down after hydration.
export default async function BookAppointmentPage({
  searchParams,
}: PageProps<"/book-appointment">) {
  const [{ settings, branches, services, servicesByBranch }, query] =
    await Promise.all([getSiteData(), searchParams]);
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const initialBranchId =
    branches.find((branch) => branch.slug === first(query.branch))?.id ?? "";
  const initialServiceId =
    services.find((service) => service.slug === first(query.treatment))?.id ??
    "";
  const reason = (first(query.reason) ?? "").slice(0, 60);
  return (
    <main id="main" className="flex-1">
      <AppointmentForm
        key={JSON.stringify([initialBranchId, initialServiceId, reason])}
        branches={branches}
        services={services}
        servicesByBranch={servicesByBranch}
        whatsappNumber={settings.whatsappNumber}
        initialBranchId={initialBranchId}
        initialServiceId={initialServiceId}
        initialReason={reason}
        initialDate={todayISO()}
      />
    </main>
  );
}
