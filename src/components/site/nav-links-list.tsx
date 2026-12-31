"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { navLinks, type NavLink } from "./nav-links";
import { useActiveHref } from "./use-active-link";

/** Desktop navigation links with the current one marked. */
export function NavLinksList({
  links = navLinks,
}: { links?: readonly NavLink[] } = {}) {
  const active = useActiveHref();

  return (
    <ul className="flex items-center gap-8 text-sm font-medium">
      {links.map((link) => {
        const current = link.href === active;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={current ? "true" : undefined}
              className={cn(
                "relative py-1 transition-colors hover:text-accent",
                current && "text-accent",
                "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-300",
                current ? "after:scale-x-100" : "after:scale-x-0",
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
