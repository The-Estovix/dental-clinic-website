export type VideoEmbed =
  { kind: "youtube"; id: string } | { kind: "instagram"; src: string };

const YOUTUBE_HOST = /^(www\.|m\.|music\.)?youtube\.com$/i;
const YOUTUBE_ID = /^[\w-]{11}$/;
const INSTAGRAM_HOST = /^(www\.)?instagram\.com$/i;

/** True for hosts we know how to embed, whether or not the link points at one video. */
export function isEmbedHost(hostname: string) {
  return (
    YOUTUBE_HOST.test(hostname) ||
    /^youtu\.be$/i.test(hostname) ||
    INSTAGRAM_HOST.test(hostname)
  );
}

/** Reads a YouTube or Instagram link to a single video. Returns null for any other link. */
export function parseVideoEmbed(link: string): VideoEmbed | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const parts = url.pathname.split("/").filter(Boolean);

  if (url.hostname.toLowerCase() === "youtu.be") {
    return parts[0] && YOUTUBE_ID.test(parts[0])
      ? { kind: "youtube", id: parts[0] }
      : null;
  }

  if (YOUTUBE_HOST.test(url.hostname)) {
    const id =
      parts[0] === "watch"
        ? url.searchParams.get("v")
        : ["shorts", "embed", "live", "v"].includes(parts[0] ?? "")
          ? parts[1]
          : null;
    return id && YOUTUBE_ID.test(id) ? { kind: "youtube", id } : null;
  }

  if (INSTAGRAM_HOST.test(url.hostname)) {
    // /reel/CODE, /p/CODE, /tv/CODE, or /username/reel/CODE
    const at = parts.findIndex((p) => ["reel", "reels", "p", "tv"].includes(p));
    const code = at >= 0 ? parts[at + 1] : undefined;
    if (!code || !/^[\w-]+$/.test(code)) return null;
    const type = parts[at] === "reels" ? "reel" : parts[at];
    return {
      kind: "instagram",
      src: `https://www.instagram.com/${type}/${code}/embed`,
    };
  }

  return null;
}
