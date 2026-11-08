"use client";

import { useId, useState } from "react";
import { prepareHeroVideo } from "@/lib/cms/convert-video";
import { MEDIA_RULES, type MediaKind } from "@/lib/cms/upload";

/**
 * Upload, hosted link and remove for one image or video.
 * Field names: `name` (file), `${name}Url` (link), `${name}Remove` (checkbox). The server checks everything again.
 */
export function MediaField({
  name,
  label,
  kind,
  currentUrl,
  allowLink = false,
  multiple = false,
  convert = false,
  onBusyChange,
  error,
}: {
  name: string;
  label: string;
  kind: MediaKind;
  currentUrl?: string | null;
  allowLink?: boolean;
  multiple?: boolean;
  /** Videos only: reshape each chosen video to a 1920x1080 landscape clip in the browser before upload. */
  convert?: boolean;
  onBusyChange?: (busy: boolean) => void;
  error?: string;
}) {
  const id = useId();
  const rule = MEDIA_RULES[kind];
  const [problem, setProblem] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const shown = problem ?? error;
  const describedBy = `${id}-hint${shown ? ` ${id}-error` : ""}`;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium">{label}</legend>

      {currentUrl && (
        <div className="flex flex-wrap items-center gap-4">
          {kind === "image" ? (
            // Dashboard thumbnail from any host an admin chose, so next/image's host allow-list does not fit.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentUrl}
              alt=""
              className="h-24 w-24 rounded-control border border-line object-cover"
            />
          ) : (
            <video
              src={currentUrl}
              muted
              preload="metadata"
              className="h-24 rounded-control border border-line"
            />
          )}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={`${name}Remove`}
              className="size-5 accent-navy"
            />
            Remove current {kind}
          </label>
        </div>
      )}

      <input
        id={id}
        type="file"
        name={name}
        multiple={multiple}
        accept={rule.types.join(",")}
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={Boolean(shown)}
        disabled={busy}
        onChange={async (event) => {
          const input = event.currentTarget;
          const files = Array.from(input.files ?? []);
          setStatus(null);

          if (!convert) {
            if (files.some((file) => file.size > rule.maxBytes)) {
              input.value = "";
              setProblem(`A file is too large. Use ${rule.label}.`);
            } else {
              setProblem(null);
            }
            return;
          }

          if (files.length === 0) {
            setProblem(null);
            return;
          }
          setProblem(null);
          setProgress(0);
          setBusy(true);
          onBusyChange?.(true);
          const ready: File[] = [];
          const notes: string[] = [];
          try {
            for (const [i, file] of files.entries()) {
              const of = `video ${i + 1} of ${files.length}`;
              setProgress(0);
              setStatus(`Checking ${of}…`);
              let result = { file, converted: false };
              try {
                result = await prepareHeroVideo(
                  file,
                  rule.maxBytes,
                  (fraction) => {
                    setProgress(fraction);
                    setStatus(`Converting ${of} for the hero`);
                  },
                );
              } catch (cause) {
                notes.push(
                  `${file.name}: ${cause instanceof Error ? cause.message : "Could not convert."} It will be uploaded as it is.`,
                );
              }
              if (result.file.size > rule.maxBytes) {
                input.value = "";
                setStatus(null);
                setProblem(
                  `${file.name} is too large. Use ${rule.label}, or a shorter clip.`,
                );
                return;
              }
              if (result.converted)
                notes.push(`${file.name}: converted to 1920×1080.`);
              ready.push(result.file);
            }
            const transfer = new DataTransfer();
            ready.forEach((file) => transfer.items.add(file));
            input.files = transfer.files;
            setStatus(notes.join(" "));
          } finally {
            setBusy(false);
            onBusyChange?.(false);
          }
        }}
        className="w-full rounded-control border border-line bg-surface px-4 py-2.5 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-ice file:px-4 file:py-1.5 file:text-navy"
      />
      <p id={`${id}-hint`} className="text-sm text-navy/70">
        {currentUrl ? "Choose a file to replace it. " : ""}
        {rule.label}.
        {convert &&
          " Videos are converted to a 1920×1080 landscape clip before upload. Vertical or small videos get a blurred background."}
      </p>
      {busy && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col gap-3 rounded-control border-2 border-[#f59e0b] bg-[#fef3c7] p-4 text-[#78350f]"
        >
          <p className="flex items-center gap-3 text-base font-semibold">
            <span
              aria-hidden="true"
              className="size-5 animate-spin rounded-full border-2 border-[#78350f] border-t-transparent"
            />
            {status} {Math.round(progress * 100)}%
          </p>
          <div
            aria-hidden="true"
            className="h-3 overflow-hidden rounded-full bg-white"
          >
            <div
              className="h-full rounded-full bg-[#b45309] transition-[width]"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <p className="text-sm font-medium">
            Do not save or close this page yet. Keep this tab open and in front
            until the conversion is complete. Save changes will turn on when it
            is done.
          </p>
        </div>
      )}
      {!busy && status && (
        <p
          role="status"
          className="rounded-control border border-navy bg-ice px-4 py-3 text-sm font-medium text-navy"
        >
          {status} You can save now.
        </p>
      )}

      {allowLink && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-link`} className="text-sm">
            Or paste a link to a hosted {kind}
          </label>
          <input
            id={`${id}-link`}
            type="url"
            name={`${name}Url`}
            placeholder="https://"
            className="w-full rounded-control border border-line bg-surface px-4 py-3 text-base text-navy placeholder:text-navy/70 focus-visible:border-steel"
          />
        </div>
      )}

      {shown && (
        <p id={`${id}-error`} role="alert" className="text-sm text-danger">
          {shown}
        </p>
      )}
    </fieldset>
  );
}
