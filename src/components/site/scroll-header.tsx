"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Sticky header that gains a shadow and a firmer background once the page has scrolled. */
export function ScrollHeader({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur transition-[background-color,box-shadow,border-color] duration-300",
        scrolled
          ? "border-line bg-cloud/95 shadow-card"
          : "border-transparent bg-cloud/70",
      )}
    >
      {children}
    </header>
  );
}
