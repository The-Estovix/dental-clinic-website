import type { MediaItem } from "@/data/types";

export function galleryLabel(item: MediaItem): string {
  return (
    item.caption.trim() ||
    `${item.category} ${item.type === "video" ? "video" : "photo"}`
  );
}

/** Only HTTPS hosted media or URLs from the configured storage project are public media. */
export function galleryMediaUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    if (url.protocol === "https:") return url.href;
    if (url.protocol === "http:" && isStorageUrl(url, "images|videos"))
      return url.href;
  } catch {
    // Invalid legacy URL: show the labelled empty state instead of breaking the page.
  }
  return null;
}

function isStorageUrl(url: URL, bucket: "images" | "images|videos"): boolean {
  try {
    const project = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
    const imagePath =
      bucket === "images"
        ? /^\/storage\/v1\/object\/public\/images\//
        : /^\/storage\/v1\/object\/public\/(images|videos)\//;
    return url.origin === project.origin && imagePath.test(url.pathname);
  } catch {
    return false;
  }
}

/** Hosted links load in the visitor's browser, not via our server-side image optimizer. */
export function galleryImageUnoptimized(value: string): boolean {
  try {
    return !isStorageUrl(new URL(value), "images");
  } catch {
    return true;
  }
}
