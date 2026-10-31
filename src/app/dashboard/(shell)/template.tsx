import type { ReactNode } from "react";
import { PageTransition } from "@/components/motion/page-transition";

// A template remounts on every navigation, so each dashboard page eases in.
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
