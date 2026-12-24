"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { MEDIA_RULES, type MediaKind } from "@/lib/cms/upload";
import { parseVideoEmbed } from "@/lib/cms/video-embed";

// File input change events cannot be relied on before React attaches handlers.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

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
  error,
}: {
  name: string;
  label: string;
  kind: MediaKind;
  currentUrl?: string | null;
  allowLink?: boolean;
  multiple?: boolean;
  error?: string;
}) {
  const id = useId();
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  const rule = MEDIA_RULES[kind];
  const [problem, setProblem] = useState<string | null>(null);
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
          ) : parseVideoEmbed(currentUrl) ? (
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-accent underline"
            >
              Open current hosted video
            </a>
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
        disabled={!hydrated}
        name={name}
        multiple={multiple}
        accept={rule.types.join(",")}
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={Boolean(shown)}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          if (files.some((file) => file.size > rule.maxBytes)) {
            event.currentTarget.value = "";
            setProblem(`A file is too large. Use ${rule.label}.`);
          } else {
            setProblem(null);
          }
        }}
        className="w-full rounded-control border border-line bg-surface px-4 py-2.5 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-tint file:px-4 file:py-1.5 file:text-navy"
      />
      <p id={`${id}-hint`} className="text-sm text-navy/70">
        {currentUrl ? "Choose a file to replace it. " : ""}
        {rule.label}.
      </p>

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
            className="w-full rounded-control border border-line bg-surface px-4 py-3 text-base text-navy placeholder:text-navy/70 focus-visible:border-accent"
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
