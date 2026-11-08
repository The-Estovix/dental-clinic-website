"use client";

import { useEffect, useRef } from "react";
import type { VideoEmbed } from "@/lib/cms/video-embed";

type EmbedProps = {
  embed: VideoEmbed;
  /** True when the hero has more than one video, so this one must hand over to the next. */
  playlist: boolean;
  onEnded: () => void;
  onPlaying: () => void;
  onFailed: () => void;
};

// Instagram gives no "finished" signal, so each Instagram video plays for this long.
const INSTAGRAM_SECONDS = 20;

export function HeroEmbed(props: EmbedProps) {
  const { embed, playlist, onEnded, onPlaying, onFailed } = props;
  const frame = useRef<HTMLIFrameElement>(null);
  // Always call the latest callbacks without re-subscribing every render.
  const handlers = useRef({ onEnded, onPlaying, onFailed });
  useEffect(() => {
    handlers.current = { onEnded, onPlaying, onFailed };
  });

  useEffect(() => {
    if (embed.kind === "instagram") {
      handlers.current.onPlaying();
      if (!playlist) return;
      const timer = setTimeout(
        () => handlers.current.onEnded(),
        INSTAGRAM_SECONDS * 1000,
      );
      return () => clearTimeout(timer);
    }

    // YouTube reports its state through postMessage once we say we are listening.
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown };
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : {};
      } catch {
        return;
      }
      const state =
        data.event === "onStateChange"
          ? data.info
          : data.event === "infoDelivery" &&
              typeof data.info === "object" &&
              data.info !== null
            ? (data.info as { playerState?: number }).playerState
            : undefined;
      if (state === 1) handlers.current.onPlaying();
      if (state === 0 && playlist) handlers.current.onEnded();
      if (data.event === "onError") handlers.current.onFailed();
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [embed, playlist]);

  if (embed.kind === "instagram") {
    return (
      <iframe
        ref={frame}
        src={embed.src}
        title="Clinic video"
        loading="lazy"
        allow="autoplay; encrypted-media"
        className="absolute inset-y-0 left-1/2 h-full w-full max-w-md -translate-x-1/2 border-0 lg:left-auto lg:right-[8%] lg:translate-x-0"
      />
    );
  }

  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    enablejsapi: "1",
    origin: window.location.origin,
  });
  // A lone video repeats on its own; in a playlist it must end so the next one can start.
  if (!playlist) {
    params.set("loop", "1");
    params.set("playlist", embed.id);
  }

  return (
    // Sized to cover the hero like object-cover does, whatever its shape.
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ containerType: "size" }}
    >
      <iframe
        ref={frame}
        src={`https://www.youtube.com/embed/${embed.id}?${params}`}
        title="Clinic video"
        allow="autoplay; encrypted-media"
        tabIndex={-1}
        onLoad={() =>
          frame.current?.contentWindow?.postMessage(
            JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
            "https://www.youtube.com",
          )
        }
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-0"
        style={{
          width: "max(100cqw, 177.78cqh)",
          height: "max(100cqh, 56.25cqw)",
        }}
      />
    </div>
  );
}
