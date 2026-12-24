"use client";

import { useState } from "react";
import { parseVideoEmbed } from "@/lib/cms/video-embed";

/** Mounted only while a visitor has explicitly opened a video in the gallery. */
export function GalleryVideo({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false);
  const embed = parseVideoEmbed(src);

  if (embed) {
    const embedUrl =
      embed.kind === "youtube"
        ? `https://www.youtube-nocookie.com/embed/${embed.id}`
        : embed.src;
    return (
      <iframe
        src={embedUrl}
        title={label}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full border-0"
      />
    );
  }

  if (failed) {
    return (
      <p
        role="status"
        className="absolute inset-0 flex items-center justify-center p-6 text-center"
      >
        This video could not be played here. Use the video source link below.
      </p>
    );
  }

  // Captions, when needed, must be provided by the clinic as part of its published video content.
  return (
    <video
      src={src}
      controls
      playsInline
      preload="none"
      aria-label={label}
      onError={() => setFailed(true)}
      className="absolute inset-0 h-full w-full object-contain"
    />
  );
}
