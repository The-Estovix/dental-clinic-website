"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

// One switch for the whole site: visitors who ask for reduced motion get no transforms or layout animation.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
