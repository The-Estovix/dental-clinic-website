import type { CmsState } from "@/lib/cms/types";

/** Result of the last save: an error is announced at once, a success politely. */
export function FormMessages({ state }: { state: CmsState }) {
  return (
    <>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      {state.ok && state.message && (
        <p role="status" className="text-sm font-medium text-navy">
          {state.message}
        </p>
      )}
    </>
  );
}
