import { LogOut } from "lucide-react";
import { logout } from "@/app/dashboard/login/actions";
import { ShellFrame } from "@/components/dashboard/shell-frame";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/admin";
import { fetchUnread } from "@/lib/inbox/unread";
import { createClient } from "@/lib/supabase/server";

// Layouts do not re-render on client navigation, so each page also calls requireAdmin().
export default async function ShellLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const admin = await requireAdmin();
  // A failed count shows no badge rather than a wrong one; realtime fills it in once connected.
  const unread = (await fetchUnread(await createClient())) ?? {
    appointments: 0,
    enquiries: 0,
  };
  return (
    <ShellFrame
      email={admin.email ?? ""}
      unread={unread}
      signOut={
        <form action={logout}>
          <Button type="submit" variant="outline" className="w-full">
            <LogOut aria-hidden="true" className="size-5 shrink-0" />
            <span>Sign out</span>
          </Button>
        </form>
      }
    >
      {children}
    </ShellFrame>
  );
}
