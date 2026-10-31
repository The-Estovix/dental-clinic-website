"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

const container: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  hidden: { y: 24 },
  shown: { y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

type Props = { children: ReactNode; className?: string };

/** A list or grid whose children slide up one after another when it scrolls into view. */
export function Stagger({ children, className }: Props) {
  return (
    <motion.ul
      className={className}
      variants={container}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {children}
    </motion.ul>
  );
}

export function StaggerItem({ children, className }: Props) {
  return (
    <motion.li data-reveal className={className} variants={item}>
      {children}
    </motion.li>
  );
}
