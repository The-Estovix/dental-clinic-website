import { logout } from "@/app/dashboard/login/actions";
import { ShellFrame } from "@/components/dashboard/shell-frame";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/admin";

// Layouts do not re-render on client navigation, so each page also calls requireAdmin().
export default async function ShellLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const admin = await requireAdmin();
  return (
    <ShellFrame
      email={admin.email ?? ""}
      signOut={
        <form action={logout}>
          <Button type="submit" variant="outline" className="w-full">
            Sign out
          </Button>
        </form>
      }
    >
      {children}
    </ShellFrame>
  );
}
