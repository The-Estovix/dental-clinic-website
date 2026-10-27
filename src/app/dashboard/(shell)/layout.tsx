import { logout } from "@/app/dashboard/login/actions";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/admin";

// Layouts do not re-render on client navigation, so each page also calls requireAdmin().
export default async function ShellLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const admin = await requireAdmin();
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="flex flex-col gap-6 border-b border-line bg-surface p-4 md:w-64 md:border-r md:border-b-0 md:p-6">
        <p className="font-serif text-xl">Diligent Dental Studio</p>
        <Sidebar />
        <div className="mt-auto flex flex-col gap-2 text-sm">
          <p className="break-all text-navy/80">{admin.email}</p>
          <form action={logout}>
            <Button type="submit" variant="outline" className="w-full">
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <main id="main" className="flex-1 p-4 sm:p-8">
        {children}
      </main>
    </div>
  );
}
