import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AppointmentForm } from "@/components/dashboard/inbox/appointment-form";
import { DetailList } from "@/components/dashboard/inbox/detail-list";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { timeSlots } from "@/lib/appointment-schema";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDay, formatReceived } from "@/lib/inbox/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Appointment",
  robots: { index: false, follow: false },
};

export default async function AppointmentPage(
  props: PageProps<"/dashboard/appointments/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const { data: a } = await supabase
    .from("appointments")
    .select("*, branches(name), services(title)")
    .eq("id", id)
    .maybeSingle();
  if (!a) notFound();

  const time = timeSlots.find((s) => s.value === a.preferred_time)?.label;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Appointment for ${a.name}`}
        description={`Received ${formatReceived(a.created_at)}`}
      />
      <Card>
        <DetailList
          items={[
            { label: "Request reference", value: a.id },
            { label: "Name", value: a.name },
            { label: "Phone", value: a.phone, href: `tel:${a.phone}` },
            {
              label: "Email",
              value: a.email,
              href: a.email ? `mailto:${a.email}` : undefined,
            },
            { label: "Branch", value: a.branches?.name },
            { label: "Treatment", value: a.services?.title },
            {
              label: "Preferred date",
              value: a.preferred_date ? formatDay(a.preferred_date) : "",
            },
            { label: "Preferred time", value: time },
            { label: "Message", value: a.message },
            {
              label: "Consent given",
              value: a.consented_at ? formatReceived(a.consented_at) : "",
            },
            {
              label: "Consent notice version",
              value: a.consent_version ?? "Not recorded",
            },
          ]}
        />
      </Card>
      <AppointmentForm
        id={a.id}
        status={a.status}
        internalNotes={a.internal_notes}
      />
    </div>
  );
}
