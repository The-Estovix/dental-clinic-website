import type { Metadata } from "next";
import { PersonNewPage } from "@/components/dashboard/cms/person-pages";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Add staff member",
  robots: { index: false, follow: false },
};

export default async function NewStaffPage() {
  await requireAdmin();
  return <PersonNewPage type="staff" />;
}
