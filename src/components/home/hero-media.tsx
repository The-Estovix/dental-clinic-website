"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Hero } from "@/data/types";

type HeroMediaProps = Pick<
  Hero,
  "videoUrl" | "mobileVideoUrl" | "posterUrl" | "posterAlt"
>;

type NetworkInformation = { saveData?: boolean };

// The poster is the default. Video is chosen only after the browser confirms motion is
// welcome, so reduced-motion and data-saver visitors never download it, and phones only
// ever get the small mobile file.
function pickVideo(videoUrl: string | null, mobileVideoUrl: string | null) {
  if (!videoUrl && !mobileVideoUrl) return null;
  if (typeof window.matchMedia !== "function") return null;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const saveData =
    (navigator as Navigator & { connection?: NetworkInformation }).connection
      ?.saveData === true;
  if (reduceMotion || saveData) return null;
  const isPhone = !window.matchMedia("(min-width: 768px)").matches;
  return isPhone ? mobileVideoUrl : videoUrl;
}

export function HeroMedia(props: HeroMediaProps) {
  const { videoUrl, mobileVideoUrl, posterUrl, posterAlt } = props;
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  useEffect(() => {
    // Reads browser-only settings, so it can only run after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVideoSrc(pickVideo(videoUrl, mobileVideoUrl));
  }, [videoUrl, mobileVideoUrl]);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[999px] bg-ice">
      {posterUrl ? (
        <Image
          src={posterUrl}
          alt={posterAlt}
          fill
          priority
          sizes="(min-width: 1024px) 28rem, 90vw"
          className="object-cover"
        />
      ) : (
        <div
          data-testid="hero-placeholder"
          className="absolute inset-0 flex items-end justify-center bg-gradient-to-b from-ice to-mist p-8 text-center text-sm text-navy"
        >
          Placeholder: clinic video or photo goes here
        </div>
      )}
      {videoSrc && (
        <video
          key={videoSrc}
          src={videoSrc}
          poster={posterUrl ?? undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}
