import { ViewTransition, type ReactNode } from "react";

/** Only route enter/exit transitions animate, never first paint or ordinary form updates. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition default="none" enter="route-content" exit="route-content">
      <div data-page-transition className="flex min-w-0 flex-1 flex-col">
        {children}
      </div>
    </ViewTransition>
  );
}
