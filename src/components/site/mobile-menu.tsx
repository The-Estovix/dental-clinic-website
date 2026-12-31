"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { bookingHref, navLinks, type NavLink } from "./nav-links";
import { useActiveHref } from "./use-active-link";

export function MobileMenu({
  links = navLinks,
}: { links?: readonly NavLink[] } = {}) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const active = useActiveHref();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 items-center rounded-full border border-navy px-5 text-sm font-medium"
      >
        {open ? "Close" : "Menu"}
      </button>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full border-t border-line bg-surface px-4 py-6 shadow-lift sm:px-6"
        >
          <ul className="flex flex-col gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={link.href === active ? "true" : undefined}
                  className={cn(
                    "block rounded-control px-3 py-3 text-lg hover:bg-tint",
                    link.href === active && "bg-tint font-medium text-accent",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink
            href={bookingHref}
            onClick={() => setOpen(false)}
            className="mt-4 w-full"
          >
            Book Appointment
          </ButtonLink>
        </nav>
      )}
    </div>
  );
}
