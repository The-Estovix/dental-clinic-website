"use client";

import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Unread } from "@/lib/inbox/unread";
import { NotificationsProvider } from "./notifications";
import { Sidebar } from "./sidebar";

/**
 * Dashboard chrome. On desktop the sidebar can collapse to icons; on phones it sits behind a
 * Menu button instead of pushing the page down. The sign-out form is passed in from the server.
 */
export function ShellFrame({
  email,
  signOut,
  unread,
  children,
}: {
  email: string;
  signOut: ReactNode;
  unread: Unread;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <NotificationsProvider initial={unread}>
      <div className="flex flex-1 flex-col md:flex-row">
        <aside
          className={cn(
            "flex flex-col gap-6 border-b border-line bg-surface p-4 transition-[width] duration-300 md:border-r md:border-b-0 md:p-6",
            collapsed ? "md:w-20 md:px-3" : "md:w-64",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <p
              className={cn(
                "font-semibold tracking-tight text-xl",
                collapsed && "md:sr-only",
              )}
            >
              Diligent Dental Studio
            </p>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="dashboard-menu"
              onClick={() => setOpen((v) => !v)}
              className="rounded-control p-2 hover:bg-tint md:hidden"
            >
              {open ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Menu aria-hidden="true" className="size-5" />
              )}
              <span className="sr-only">
                {open ? "Close menu" : "Open menu"}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={collapsed}
              onClick={() => setCollapsed((v) => !v)}
              className="hidden rounded-control p-2 hover:bg-tint md:block"
            >
              {collapsed ? (
                <PanelLeftOpen aria-hidden="true" className="size-5" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="size-5" />
              )}
              <span className="sr-only">Collapse sidebar</span>
            </button>
          </div>
          <div
            id="dashboard-menu"
            className={cn(
              "flex-col gap-6 md:flex md:flex-1",
              open ? "flex" : "hidden",
            )}
          >
            <Sidebar collapsed={collapsed} onNavigate={() => setOpen(false)} />
            <div
              className={cn(
                "mt-auto flex flex-col gap-2 text-sm",
                collapsed && "md:[&_p]:sr-only",
              )}
            >
              <p className="break-all text-navy/80">{email}</p>
              {signOut}
            </div>
          </div>
        </aside>
        <main id="main" className="min-w-0 flex-1 p-4 sm:p-8">
          {children}
        </main>
      </div>
    </NotificationsProvider>
  );
}
