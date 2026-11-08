"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { Field, control } from "@/components/ui/field";

type Props = {
  label: string;
  hint?: string;
  error?: string;
} & Omit<ComponentProps<"input">, "type">;

/** Password field with a toggle to reveal what was typed. */
export function PasswordInput({
  label,
  hint,
  error,
  className,
  ...props
}: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <input
            id={id}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            className={cn(control, "pr-12")}
            {...props}
            type={visible ? "text" : "password"}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-navy/70 hover:text-navy"
          >
            {visible ? (
              <EyeOff aria-hidden className="size-5" />
            ) : (
              <Eye aria-hidden className="size-5" />
            )}
          </button>
        </div>
      )}
    </Field>
  );
}
