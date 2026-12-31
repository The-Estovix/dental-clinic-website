"use client";

import { Menu, PanelLeftClose, PanelLeftOpen, Smile, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Unread } from "@/lib/inbox/unread";
import { InboxConnection, NotificationsProvider } from "./notifications";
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
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);

  return (
    <NotificationsProvider initial={unread}>
      <div className="flex flex-1 flex-col bg-cloud md:flex-row">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>
        <aside
          onKeyDown={(event) => {
            if (
              event.key === "Escape" &&
              open &&
              menuButton.current?.offsetParent !== null
            ) {
              setOpen(false);
              menuButton.current?.focus();
            }
          }}
          className={cn(
            "flex flex-col gap-4 border-b border-line bg-surface p-4 transition-[width] duration-300 md:sticky md:top-0 md:h-dvh md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:p-5",
            collapsed ? "md:w-20 md:px-3" : "md:w-64",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white"
              >
                <Smile className="size-5" />
              </span>
              <p
                className={cn(
                  "leading-tight font-semibold tracking-tight",
                  collapsed && "md:sr-only",
                )}
              >
                Diligent Dental Studio
                <span className="block text-xs font-normal text-navy/70">
                  Admin
                </span>
              </p>
            </div>
            <button
              type="button"
              ref={menuButton}
              aria-expanded={open}
              aria-controls="dashboard-menu"
              onClick={() => setOpen((v) => !v)}
              className="flex size-11 shrink-0 items-center justify-center rounded-control hover:bg-tint md:hidden"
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
            <Sidebar
              collapsed={collapsed}
              onNavigate={() => {
                if (open) {
                  setOpen(false);
                  main.current?.focus();
                }
              }}
            />
            <div
              className={cn(
                "px-4",
                collapsed && "md:flex md:justify-center md:px-0",
              )}
            >
              <InboxConnection collapsed={collapsed} />
            </div>
            <div
              className={cn(
                "mt-auto flex flex-col gap-3 border-t border-line pt-4 text-sm",
                collapsed && "md:[&_p]:sr-only",
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-semibold text-accent uppercase"
                >
                  {email.charAt(0) || "A"}
                </span>
                <p className="min-w-0 break-all text-navy/80">{email}</p>
              </div>
              <div
                className={cn(
                  collapsed && "md:[&_button]:px-2 md:[&_button_span]:sr-only",
                )}
              >
                {signOut}
              </div>
            </div>
          </div>
        </aside>
        <main
          ref={main}
          id="main"
          tabIndex={-1}
          className="min-w-0 flex-1 p-4 sm:p-8 lg:p-10"
        >
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </NotificationsProvider>
  );
}
