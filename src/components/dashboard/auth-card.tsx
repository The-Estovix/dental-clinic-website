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
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 shadow-sm">
        <h1 className="font-semibold tracking-tight text-3xl">{title}</h1>
        {description && <p className="mt-2 text-navy/80">{description}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
