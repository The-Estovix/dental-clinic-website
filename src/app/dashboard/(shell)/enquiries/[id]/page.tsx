import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { DetailList } from "@/components/dashboard/inbox/detail-list";
import { EnquiryStatusForm } from "@/components/dashboard/inbox/enquiry-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/admin";
import { formatReceived } from "@/lib/inbox/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Enquiry",
  robots: { index: false, follow: false },
};

export default async function EnquiryPage(
  props: PageProps<"/dashboard/enquiries/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) notFound();

  const supabase = await createClient();
  const { data: e } = await supabase
    .from("enquiries")
    .select("*, branches(name)")
    .eq("id", id)
    .maybeSingle();
  if (!e) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Enquiry from ${e.name}`}
        description={`Received ${formatReceived(e.created_at)}`}
      />
      <Card>
        <DetailList
          items={[
            { label: "Request reference", value: e.id },
            { label: "Name", value: e.name },
            {
              label: "Phone",
              value: e.phone,
              href: e.phone ? `tel:${e.phone}` : undefined,
            },
            {
              label: "Email",
              value: e.email,
              href: e.email ? `mailto:${e.email}` : undefined,
            },
            { label: "Branch", value: e.branches?.name },
            { label: "Message", value: e.message },
            {
              label: "Consent given",
              value: e.consented_at ? formatReceived(e.consented_at) : "",
            },
            {
              label: "Consent notice version",
              value: e.consent_version ?? "Not recorded",
            },
          ]}
        />
      </Card>
      <EnquiryStatusForm id={e.id} status={e.status} />
    </div>
  );
}
