"use client";

import { useRef, useState, useTransition } from "react";
import { deleteRow, setVisibility } from "@/app/dashboard/(shell)/actions";
import { Button } from "@/components/ui/button";

/** Publish or hide (approve or hide) without leaving the list. */
export function VisibilityToggle({
  table,
  id,
  visible,
  title,
  onLabel = "Hide",
  offLabel = "Publish",
}: {
  table: string;
  id: string;
  visible: boolean;
  title: string;
  onLabel?: string;
  offLabel?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <Button
        variant="soft"
        disabled={pending}
        aria-label={`${visible ? onLabel : offLabel} ${title}`}
        onClick={() =>
          start(async () => {
            setError(null);
            try {
              const result = await setVisibility(table, id, !visible);
              setError(result.ok ? null : result.error);
            } catch {
              setError(
                "Could not confirm the update. Refresh the list and try again.",
              );
            }
          })
        }
      >
        {visible ? onLabel : offLabel}
      </Button>
      {error && (
        <span role="alert" className="text-sm text-danger">
          {error}
        </span>
      )}
    </>
  );
}

/** Delete behind a confirmation dialog. */
export function DeleteButton({
  table,
  id,
  title,
}: {
  table: string;
  id: string;
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <Button
        variant="outline"
        aria-label={`Delete ${title}`}
        onClick={() => {
          setError(null);
          dialog.current?.showModal();
        }}
      >
        Delete
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={`delete-${id}`}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-card bg-surface p-6 text-navy shadow-card backdrop:bg-ink/50"
      >
        <h2
          id={`delete-${id}`}
          className="font-semibold tracking-tight text-2xl"
        >
          Delete {title}?
        </h2>
        <p className="mt-2 text-navy/80">
          This removes it from the website and cannot be undone. To keep it but
          stop showing it, hide it instead.
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => dialog.current?.close()}
          >
            Cancel
          </Button>
          <Button
            disabled={pending}
            onClick={() =>
              start(async () => {
                setError(null);
                try {
                  const result = await deleteRow(table, id);
                  if (result.ok) {
                    dialog.current?.close();
                  } else {
                    setError(result.error);
                  }
                } catch {
                  setError(
                    "Could not confirm the deletion. Refresh the list before trying again.",
                  );
                }
              })
            }
          >
            {pending ? "Deleting…" : "Confirm delete"}
          </Button>
        </div>
      </dialog>
    </>
  );
}
