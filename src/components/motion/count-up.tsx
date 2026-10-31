"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

// First run of digits, with any text around it kept as is: "15+" or "2,500 patients".
const NUMBER = /\d[\d,]*/;

/**
 * Renders the final value, so server output, no-JS and reduced-motion visitors always see the
 * real figure. Once in view it counts up from zero by rewriting the number part of the text.
 * Values with no digits (a word, a year range) are left alone.
 */
export function CountUp({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    const match = NUMBER.exec(value);
    if (!el || !inView || reduced || !match) return;
    const target = Number(match[0].replaceAll(",", ""));
    const grouped = match[0].includes(",");
    const [before, after] = [
      value.slice(0, match.index),
      value.slice(match.index + match[0].length),
    ];
    const controls = animate(0, target, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (n) => {
        const rounded = Math.round(n);
        el.textContent = `${before}${grouped ? rounded.toLocaleString("en-US") : rounded}${after}`;
      },
      onComplete: () => {
        el.textContent = value;
      },
    });
    return () => controls.stop();
  }, [inView, reduced, value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
