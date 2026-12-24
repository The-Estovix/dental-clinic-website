import type { ReactNode } from "react";
import { PageTransition } from "@/components/motion/page-transition";

// Header, footer and contact bar persist in the layout and are not animated.
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
