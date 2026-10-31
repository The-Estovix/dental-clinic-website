import type { Metadata } from "next";
import { PersonEditPage } from "@/components/dashboard/cms/person-pages";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Edit doctor",
  robots: { index: false, follow: false },
};

export default async function EditDoctorPage(
  props: PageProps<"/dashboard/doctors/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  return <PersonEditPage type="doctor" id={id} />;
}
