"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Hero } from "@/data/types";
import { parseVideoEmbed } from "@/lib/cms/video-embed";
import { HeroEmbed } from "./hero-embed";

type HeroMediaProps = Pick<Hero, "videoUrls" | "posterUrl" | "posterAlt">;

type NetworkInformation = { saveData?: boolean };

// The poster is the default. Video is chosen only after the browser confirms motion is
// welcome, so reduced-motion and data-saver visitors never download it.
function pickVideos(videoUrls: string[]) {
  if (videoUrls.length === 0) return [];
  if (typeof window.matchMedia !== "function") return [];
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const saveData =
    (navigator as Navigator & { connection?: NetworkInformation }).connection
      ?.saveData === true;
  return reduceMotion || saveData ? [] : videoUrls;
}

export function HeroMedia(props: HeroMediaProps) {
  const { videoUrls, posterUrl, posterAlt } = props;
  const [videos, setVideos] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // Reads browser-only settings, so it can only run after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVideos(pickVideos(videoUrls));
    setIndex(0);
  }, [videoUrls]);

  const videoSrc = videos[index % Math.max(videos.length, 1)] ?? null;
  // Next video when one ends or fails to load; after the last one it starts over.
  const next = () => setIndex((i) => (i + 1) % videos.length);
  // Stops skipping once every video has failed in a row, so a broken set cannot spin.
  const failures = useRef(0);
  const skipBroken = () => {
    failures.current += 1;
    if (failures.current < videos.length) next();
  };

  const canSwitch = videos.length > 1;
  const embed = videoSrc ? parseVideoEmbed(videoSrc) : null;

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-tint${canSwitch ? " cursor-pointer" : ""}`}
      onClick={canSwitch ? next : undefined}
    >
      {posterUrl ? (
        <Image
          src={posterUrl}
          alt={posterAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      ) : (
        <div
          data-testid="hero-placeholder"
          className="absolute inset-0 flex items-end justify-center bg-gradient-to-b from-tint to-tint-strong p-8 text-center text-sm text-navy"
        >
          Placeholder: clinic video or photo goes here
        </div>
      )}
      {embed && videoSrc && (
        <HeroEmbed
          key={videoSrc}
          embed={embed}
          playlist={canSwitch}
          onEnded={next}
          onPlaying={() => {
            failures.current = 0;
          }}
          onFailed={skipBroken}
        />
      )}
      {videoSrc && !embed && (
        <video
          key={videoSrc}
          src={videoSrc}
          poster={posterUrl ?? undefined}
          autoPlay
          muted
          loop={videos.length === 1}
          onPlaying={() => {
            failures.current = 0;
          }}
          onEnded={videos.length > 1 ? next : undefined}
          onError={videos.length > 1 ? skipBroken : undefined}
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {canSwitch && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            next();
          }}
          aria-label="Play next video"
          className="absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-full bg-ink/60 px-3.5 py-2 text-xs font-medium text-white backdrop-blur hover:bg-ink/80"
        >
          {videos.map((_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${i === index % videos.length ? "bg-white" : "bg-white/40"}`}
            />
          ))}
          Next video
        </button>
      )}
    </div>
  );
}
