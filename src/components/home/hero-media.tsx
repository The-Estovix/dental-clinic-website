"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Hero } from "@/data/types";
import { parseVideoEmbed } from "@/lib/cms/video-embed";
import { HeroEmbed } from "./hero-embed";

type HeroMediaProps = Pick<Hero, "videoUrls" | "posterUrl" | "posterAlt">;

type NetworkInformation = Partial<EventTarget> & { saveData?: boolean };

// The poster is the default. Video is chosen only after the browser confirms motion is
// welcome, so reduced-motion and data-saver visitors never download it. On narrow
// viewports and for third-party embeds, playback requires a deliberate action.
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
  const [paused, setPaused] = useState(true);
  const [failed, setFailed] = useState(false);
  const [userStarted, setUserStarted] = useState(false);
  const failures = useRef(0);

  useEffect(() => {
    // Reads browser-only settings, so it can only run after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVideos(pickVideos(videoUrls));
    // Phone and tablet visitors opt into video; desktop local clips may autoplay.
    const desktop = window.matchMedia?.("(min-width: 1024px)");
    const startsWithEmbed = Boolean(
      videoUrls[0] && parseVideoEmbed(videoUrls[0]),
    );
    setPaused(!desktop?.matches || startsWithEmbed);
    setUserStarted(false);
    setIndex(0);
    setFailed(false);
    failures.current = 0;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & { connection?: NetworkInformation }
    ).connection;
    const update = () => setVideos(pickVideos(videoUrls));
    const pauseOnNarrow = () => {
      if (!desktop?.matches) setPaused(true);
    };
    desktop?.addEventListener?.("change", pauseOnNarrow);
    motion?.addEventListener?.("change", update);
    connection?.addEventListener?.("change", update);
    return () => {
      desktop?.removeEventListener?.("change", pauseOnNarrow);
      motion?.removeEventListener?.("change", update);
      connection?.removeEventListener?.("change", update);
    };
  }, [videoUrls]);

  const selectedVideo = videos[index % Math.max(videos.length, 1)];
  const requiresPlay = Boolean(
    selectedVideo && parseVideoEmbed(selectedVideo) && !userStarted,
  );
  const videoSrc =
    paused || failed || requiresPlay ? null : (selectedVideo ?? null);
  // Next video when one ends or fails to load; after the last one it starts over.
  const next = () => {
    if (videos.length > 0) setIndex((i) => (i + 1) % videos.length);
  };
  // Stops skipping once every video has failed in a row, so a broken set cannot spin.
  const skipBroken = () => {
    failures.current += 1;
    if (failures.current < videos.length) next();
    else setFailed(true);
  };

  const canSwitch = videoSrc !== null && videos.length > 1;
  const embed = videoSrc ? parseVideoEmbed(videoSrc) : null;

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-tint${canSwitch ? " cursor-pointer" : ""}`}
      onClick={canSwitch ? next : undefined}
    >
      <div data-hero-media-visual className="absolute inset-0">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={posterAlt}
            fill
            preload
            sizes="(min-width: 1152px) 30rem, (min-width: 1024px) 45vw, calc(100vw - 2rem)"
            className="object-cover"
          />
        ) : (
          <div
            data-testid="hero-placeholder"
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-tint to-tint-strong p-8 text-center text-sm text-navy"
          >
            {videoUrls.length > 0
              ? failed
                ? "Clinic video unavailable"
                : "Clinic video"
              : "Placeholder: clinic video or photo goes here"}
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
            onError={skipBroken}
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </div>
      {videos.length > 0 && (
        <div className="absolute inset-x-3 bottom-3 z-10 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setUserStarted(true);
              if (requiresPlay) {
                setPaused(false);
              } else if (failed) {
                failures.current = 0;
                setFailed(false);
                setPaused(false);
              } else {
                setPaused((value) => !value);
              }
            }}
            className="min-h-11 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-ink"
          >
            {failed
              ? "Retry video"
              : paused || requiresPlay
                ? "Play video"
                : "Pause video"}
          </button>
          {canSwitch && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                next();
              }}
              aria-label="Play next video"
              className="flex min-h-11 items-center gap-2 rounded-full bg-navy px-3.5 py-2 text-sm font-medium text-white hover:bg-ink"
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
      )}
    </div>
  );
}
