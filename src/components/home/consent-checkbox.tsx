import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/cn";

/** Required consent tick for the public forms, with its error wired up for assistive tech. */
export function ConsentCheckbox({
  text,
  error,
  className,
}: {
  text: string;
  error?: string;
  className?: string;
}) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="flex items-start gap-3 text-sm">
        <input
          id={id}
          type="checkbox"
          name="consent"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-0.5 size-5 shrink-0 accent-navy"
        />
        <span>{text}</span>
      </label>
      <p className="pl-8 text-sm">
        <Link href="/privacy" className="underline underline-offset-2">
          Read how we handle your request and contact details.
        </Link>
      </p>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
