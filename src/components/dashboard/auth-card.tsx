import { Smile } from "lucide-react";
import type { ReactNode } from "react";

export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden bg-cloud px-4 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -z-10 size-[32rem] -translate-x-1/2 rounded-full bg-tint blur-3xl"
      />
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-xl bg-accent text-white"
          >
            <Smile className="size-5" />
          </span>
          <p className="font-semibold tracking-tight">Diligent Dental Studio</p>
        </div>
        <div className="rounded-card bg-surface p-8 shadow-lift">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h1>
          {description && <p className="mt-2 text-navy/70">{description}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
