import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "soft";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,color,border-color,box-shadow,transform] duration-200 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-navy text-cloud shadow-sm hover:-translate-y-0.5 hover:bg-ink hover:shadow-md active:translate-y-0",
  outline:
    "border border-navy/20 bg-surface text-navy hover:-translate-y-0.5 hover:border-navy hover:bg-cloud active:translate-y-0",
  soft: "bg-tint text-navy hover:-translate-y-0.5 hover:bg-tint-strong active:translate-y-0",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-6 text-sm",
  lg: "min-h-14 px-8 text-base",
};

type StyleOptions = { variant?: Variant; size?: Size; className?: string };

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: StyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleOptions) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleOptions) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...props} />
  );
}
