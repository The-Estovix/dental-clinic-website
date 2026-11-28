"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navLinks } from "./nav-links";

// Homepage sections the nav links point at, top to bottom.
const sectionIds = navLinks
  .map((link) => link.href.split("#")[1])
  .filter((id): id is string => Boolean(id));

// A section counts as "current" once its top has scrolled past this line.
const OFFSET = 140;

/**
 * The href of the nav link that matches where the visitor is. On the homepage it follows the
 * scroll position; on a treatment page it is the Treatments link; elsewhere nothing is active.
 */
export function useActiveHref(): string | null {
  // usePathname can be null outside the App Router (for example in unit tests).
  const pathname = usePathname() ?? "";
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    const update = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom) return setSection("contact");
      const current = [...sectionIds]
        .reverse()
        .find(
          (id) =>
            (document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity) <= OFFSET,
        );
      setSection(current ?? null);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  if (pathname.startsWith("/treatments")) return "/#treatments";
  if (pathname !== "/") return null;
  return section ? `/#${section}` : "/";
}
