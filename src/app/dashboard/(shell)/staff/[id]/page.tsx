import type { Metadata } from "next";
import { PersonEditPage } from "@/components/dashboard/cms/person-pages";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Edit staff member",
  robots: { index: false, follow: false },
};

export default async function EditStaffPage(
  props: PageProps<"/dashboard/staff/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  return <PersonEditPage type="staff" id={id} />;
}
