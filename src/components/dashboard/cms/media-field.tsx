"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useFormStatus } from "react-dom";
import {
  MEDIA_RULES,
  STAGING_BUCKET,
  validateUpload,
  type MediaKind,
} from "@/lib/cms/upload";
import type { CmsState } from "@/lib/cms/types";
import { createClient } from "@/lib/supabase/client";
import { parseVideoEmbed } from "@/lib/cms/video-embed";

// File input change events cannot be relied on before React attaches handlers.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/**
 * Upload, hosted link and remove for one image or video.
 * File bytes go directly to private Storage; only the staged paths are submitted to the server.
 */
export function MediaField({
  name,
  label,
  kind,
  currentUrl,
  allowLink = false,
  multiple = false,
  error,
  result,
  maxFiles = multiple ? 20 : 1,
}: {
  name: string;
  label: string;
  kind: MediaKind;
  currentUrl?: string | null;
  allowLink?: boolean;
  multiple?: boolean;
  error?: string;
  result?: CmsState;
  maxFiles?: number;
}) {
  const id = useId();
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  const rule = MEDIA_RULES[kind];
  const [problem, setProblem] = useState<string | null>(null);
  const [staged, setStaged] = useState<{ path: string; name: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [lastResult, setLastResult] = useState(result);
  const input = useRef<HTMLInputElement>(null);
  const blocked = useRef(false);
  const { pending: saving } = useFormStatus();

  // A successful save consumes staging paths. On failed saves, keep them so the
  // editor can retry without uploading again (even if React resets the native input).
  if (lastResult !== result) {
    setLastResult(result);
    if (result?.ok) {
      setStaged([]);
      setProblem(null);
    }
  }

  // CMS forms use noValidate. Stop submit in capture before the action can run
  // if any of its media fields is uploading or has an unresolved upload error.
  useEffect(() => {
    const form = input.current?.form;
    const prevent = (event: SubmitEvent) => {
      if (blocked.current) {
        event.preventDefault();
        input.current?.focus();
      }
    };
    form?.addEventListener("submit", prevent, true);
    return () => form?.removeEventListener("submit", prevent, true);
  }, []);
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
        ref={input}
        disabled={!hydrated || uploading || saving}
        multiple={multiple}
        accept={rule.types.join(",")}
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={Boolean(shown)}
        onChange={async (event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          const previous = staged.map((file) => file.path);
          event.currentTarget.value = "";
          blocked.current = true;
          setStaged([]);
          setProblem(null);
          setUploading(true);
          const uploaded: { path: string; name: string }[] = [];
          let client: ReturnType<typeof createClient> | undefined;
          try {
            if (files.length > maxFiles)
              throw new Error(`Choose at most ${maxFiles} files at a time.`);
            if (files.some((file) => file.size > rule.maxBytes))
              throw new Error(`A file is too large. Use ${rule.label}.`);
            if (previous.length || files.length) {
              client = createClient();
              if (previous.length)
                await client.storage.from(STAGING_BUCKET).remove(previous);
            }
            if (files.length && client) {
              const {
                data: { user },
                error: authError,
              } = await client.auth.getUser();
              if (authError || !user)
                throw new Error("Your session has expired. Sign in again.");
              for (const file of files) {
                const check = await validateUpload(file, kind);
                if (!check.ok) throw new Error(`${file.name}: ${check.error}`);
                const path = `${user.id}/${kind}/${crypto.randomUUID()}`;
                const { error: uploadError } = await client.storage
                  .from(STAGING_BUCKET)
                  .upload(path, file, {
                    contentType: check.contentType,
                    upsert: false,
                    cacheControl: "0",
                  });
                if (uploadError) throw new Error("Upload failed. Try again.");
                uploaded.push({ path, name: file.name });
              }
            }
            setStaged(uploaded);
            blocked.current = false;
          } catch (uploadError) {
            if (client && uploaded.length) {
              await client.storage
                .from(STAGING_BUCKET)
                .remove(uploaded.map((file) => file.path))
                .catch(() => {});
            }
            setProblem(
              uploadError instanceof Error
                ? uploadError.message
                : "Upload failed. Try again.",
            );
          } finally {
            setUploading(false);
          }
        }}
        className="w-full rounded-control border border-line bg-surface px-4 py-2.5 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-tint file:px-4 file:py-1.5 file:text-navy"
      />
      <p id={`${id}-hint`} className="text-sm text-navy/70">
        {currentUrl ? "Choose a file to replace it. " : ""}
        {rule.label}.
      </p>

      {staged.map((file) => (
        <input
          key={file.path}
          name={`${name}Upload`}
          value={file.path}
          type="hidden"
        />
      ))}
      {uploading && (
        <p role="status" className="text-sm">
          Uploading to media storage. Wait before saving.
        </p>
      )}
      {staged.length > 0 && (
        <p role="status" className="text-sm">
          Ready to save: {staged.map((file) => file.name).join(", ")}
        </p>
      )}
      {!uploading && !saving && (problem || staged.length > 0) && (
        <button
          type="button"
          className="w-fit text-sm underline"
          onClick={() => {
            const paths = staged.map((file) => file.path);
            setStaged([]);
            setProblem(null);
            blocked.current = false;
            if (paths.length) {
              void createClient()
                .storage.from(STAGING_BUCKET)
                .remove(paths)
                .catch(() => {});
            }
          }}
        >
          Clear selected files
        </button>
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
