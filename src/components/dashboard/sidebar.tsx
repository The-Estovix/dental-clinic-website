"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { DASHBOARD_NAV } from "./nav-items";
import { useUnread } from "./notifications";

/** `collapsed` shows icons only; the labels stay in the DOM for screen readers. */
export function Sidebar({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const unread = useUnread();
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {DASHBOARD_NAV.map(({ href, label, icon: Icon, badge }) => {
        const count = badge ? unread[badge] : 0;
        const active =
          href === "/dashboard"
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? label : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-control px-4 py-2.5 text-sm font-medium transition-colors",
              active ? "text-cloud" : "text-navy hover:bg-tint",
              collapsed && "justify-center px-0",
            )}
          >
            {active && (
              <motion.span
                layoutId="sidebar-active"
                aria-hidden="true"
                className="absolute inset-0 rounded-control bg-navy"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <Icon aria-hidden="true" className="relative size-5 shrink-0" />
            <span className={cn("relative", collapsed && "sr-only")}>
              {label}
            </span>
            {count > 0 && (
              <span
                className={cn(
                  "relative ml-auto min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-semibold",
                  active ? "bg-cloud text-navy" : "bg-navy text-cloud",
                  collapsed && "absolute top-1 right-2 ml-0 min-w-5 px-1",
                )}
              >
                <span aria-hidden="true">{count > 99 ? "99+" : count}</span>
                <span className="sr-only">{count} new</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
