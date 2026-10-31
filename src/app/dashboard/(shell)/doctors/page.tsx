import type { Metadata } from "next";
import { PersonListPage } from "@/components/dashboard/cms/person-pages";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Doctors",
  robots: { index: false, follow: false },
};

export default async function DoctorsPage() {
  await requireAdmin();
  return <PersonListPage type="doctor" />;
}
