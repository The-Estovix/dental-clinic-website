import type { Metadata } from "next";
import { logout } from "@/app/dashboard/login/actions";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

// Placeholder landing page; replaced by the real dashboard shell in 3C.
export default async function DashboardPage() {
  const admin = await requireAdmin();
  return (
    <main className="flex flex-1 flex-col items-start gap-4 p-8">
      <h1 className="font-serif text-3xl">Dashboard</h1>
      <p>Signed in as {admin.email}.</p>
      <form action={logout}>
        <Button type="submit" variant="outline">
          Sign out
        </Button>
      </form>
    </main>
  );
}
