import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { isEmbedHost, parseVideoEmbed } from "@/lib/cms/video-embed";

export type MediaKind = "image" | "video";

// Mirrors the bucket limits in supabase/migrations/20261027000300_storage_buckets.sql.
export const MEDIA_RULES = {
  image: {
    bucket: "images",
    maxBytes: 5 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp"],
    label: "JPEG, PNG or WebP, up to 5 MB",
  },
  video: {
    bucket: "videos",
    maxBytes: 50 * 1024 * 1024,
    types: ["video/mp4", "video/webm"],
    label: "MP4 or WebM, up to 50 MB",
  },
} as const;

const EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

/** Identifies a file by its first bytes, because the browser-sent type can be anything. */
export function sniffType(head: Uint8Array): string | null {
  const is = (offset: number, bytes: number[]) =>
    bytes.every((b, i) => head[offset + i] === b);
  if (is(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (is(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    return "image/png";
  if (is(0, [0x52, 0x49, 0x46, 0x46]) && is(8, [0x57, 0x45, 0x42, 0x50]))
    return "image/webp";
  if (is(4, [0x66, 0x74, 0x79, 0x70])) return "video/mp4";
  if (is(0, [0x1a, 0x45, 0xdf, 0xa3])) return "video/webm";
  return null;
}

export type UploadCheck =
  { ok: true; contentType: string } | { ok: false; error: string };

/** Server-side check of size and real file type. The client check is only a courtesy. */
export async function validateUpload(
  file: File,
  kind: MediaKind,
): Promise<UploadCheck> {
  const rule = MEDIA_RULES[kind];
  if (file.size === 0) return { ok: false, error: "The file is empty." };
  if (file.size > rule.maxBytes) {
    return { ok: false, error: `The file is too large. Use ${rule.label}.` };
  }
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const real = sniffType(head);
  if (!real || !(rule.types as readonly string[]).includes(real)) {
    return { ok: false, error: `Wrong file type. Use ${rule.label}.` };
  }
  return { ok: true, contentType: real };
}

type Client = SupabaseClient<Database>;

export async function uploadMedia(
  supabase: Client,
  file: File,
  kind: MediaKind,
  folder: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const check = await validateUpload(file, kind);
  if (!check.ok) return check;

  const { bucket } = MEDIA_RULES[kind];
  const path = `${folder}/${crypto.randomUUID()}.${EXTENSION[check.contentType]}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: check.contentType });
  if (error) return { ok: false, error: "The upload failed. Try again." };

  return {
    ok: true,
    url: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl,
  };
}

/** Bucket and path when the URL points at one of our own buckets. */
export function parseStorageUrl(url: string | null | undefined) {
  if (!url) return null;
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!projectUrl) return null;

  try {
    const candidate = new URL(url);
    const project = new URL(projectUrl);
    if (candidate.origin !== project.origin) return null;

    const match = candidate.pathname.match(
      /^\/storage\/v1\/object\/public\/(images|videos)\/(.+)$/,
    );
    if (!match) return null;

    const path = decodeURIComponent(match[2]);
    const segments = path.split("/");
    if (
      !path ||
      segments.some(
        (segment) => !segment || segment === "." || segment === "..",
      )
    ) {
      return null;
    }
    return { bucket: match[1], path };
  } catch {
    return null;
  }
}

/** Deletes files we host. Links to other hosts are left alone. Failures are ignored: an orphan file is harmless. */
export async function removeMedia(
  supabase: Client,
  urls: (string | null | undefined)[],
) {
  const byBucket = new Map<string, string[]>();
  for (const url of urls) {
    const parsed = parseStorageUrl(url);
    if (parsed) {
      byBucket.set(parsed.bucket, [
        ...(byBucket.get(parsed.bucket) ?? []),
        parsed.path,
      ]);
    }
  }
  await Promise.all(
    [...byBucket].map(([bucket, paths]) =>
      supabase.storage.from(bucket).remove(paths),
    ),
  );
}

export type ResolvedMediaList =
  | { ok: true; urls: string[]; added: string[]; stale: string[] }
  | { ok: false; error: string };

// Sites whose links are web pages, not video files, and that we cannot embed either.
// YouTube and Instagram are handled separately: the hero embeds them.
const PAGE_HOSTS =
  /(^|\.)(vimeo\.com|facebook\.com|fb\.watch|drive\.google\.com|dropbox\.com)$/i;

/**
 * Like resolveMedia, for a list of files (the hero videos).
 * Form fields: `field` (files, several allowed), `${field}Url` (one pasted https link),
 * `${field}Remove` (checkboxes whose value is the URL to drop). New items go after the kept ones.
 * `added` are files uploaded just now (delete them if the save fails); `stale` are removed ones to delete after it saves.
 */
export async function resolveMediaList(
  supabase: Client,
  formData: FormData,
  field: string,
  kind: MediaKind,
  folder: string,
  current: string[],
  max: number,
): Promise<ResolvedMediaList> {
  const removed = formData
    .getAll(`${field}Remove`)
    .filter((v): v is string => typeof v === "string" && current.includes(v));
  const kept = current.filter((url) => !removed.includes(url));

  const files = formData
    .getAll(field)
    .filter((f): f is File => f instanceof File && f.size > 0);

  const link = formData.get(`${field}Url`);
  const links: string[] = [];
  if (typeof link === "string" && link.trim() !== "") {
    const value = link.trim();
    let url: URL | null = null;
    try {
      url = new URL(value);
    } catch {
      url = null;
    }
    if (!url || url.protocol !== "https:") {
      return { ok: false, error: "The link must start with https://" };
    }
    if (isEmbedHost(url.hostname) && !parseVideoEmbed(value)) {
      return {
        ok: false,
        error:
          "Paste the link to one specific YouTube or Instagram video (a watch, shorts, reel or post link).",
      };
    }
    if (PAGE_HOSTS.test(url.hostname)) {
      return {
        ok: false,
        error:
          "That link is a web page (Vimeo, Drive, etc.), not a video file. Upload the video file, paste a YouTube or Instagram video link, or paste a direct link that ends in .mp4 or .webm.",
      };
    }
    links.push(value);
  }

  if (kept.length + links.length + files.length > max) {
    return { ok: false, error: `You can add at most ${max} videos.` };
  }

  const added: string[] = [];
  for (const file of files) {
    const result = await uploadMedia(supabase, file, kind, folder);
    if (!result.ok) {
      await removeMedia(supabase, added);
      return { ok: false, error: `${file.name}: ${result.error}` };
    }
    added.push(result.url);
  }

  return {
    ok: true,
    urls: [...kept, ...links, ...added],
    added,
    stale: removed,
  };
}

export type ResolvedMedia =
  | { ok: true; url: string | null; stale: string | null }
  | { ok: false; error: string };

/**
 * Works out the new value of one media field from the form:
 * a chosen file wins, then a pasted https link, then "remove", otherwise the current value stays.
 * `stale` is the old URL to delete once the row has saved.
 */
export async function resolveMedia(
  supabase: Client,
  formData: FormData,
  field: string,
  kind: MediaKind,
  folder: string,
  current: string | null,
  { allowLink = true }: { allowLink?: boolean } = {},
): Promise<ResolvedMedia> {
  const file = formData.get(field);
  if (file instanceof File && file.size > 0) {
    const uploaded = await uploadMedia(supabase, file, kind, folder);
    if (!uploaded.ok) return uploaded;
    return { ok: true, url: uploaded.url, stale: current };
  }

  const link = formData.get(`${field}Url`);
  if (allowLink && typeof link === "string" && link.trim() !== "") {
    const value = link.trim();
    let valid = false;
    try {
      valid = new URL(value).protocol === "https:";
    } catch {
      valid = false;
    }
    if (!valid) {
      return { ok: false, error: "The link must start with https://" };
    }
    return { ok: true, url: value, stale: value === current ? null : current };
  }

  if (formData.get(`${field}Remove`) === "on") {
    return { ok: true, url: null, stale: current };
  }
  return { ok: true, url: current, stale: null };
}
