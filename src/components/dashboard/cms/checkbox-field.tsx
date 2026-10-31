import type { ComponentProps } from "react";

export function CheckboxField({
  label,
  hint,
  ...props
}: { label: string; hint?: string } & Omit<ComponentProps<"input">, "type">) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-navy"
        {...props}
      />
      <span>
        <span className="font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-navy/70">{hint}</span>}
      </span>
    </label>
  );
}
