"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { MediaItem } from "@/data/types";
import {
  galleryImageUnoptimized,
  galleryLabel,
  galleryMediaUrl,
} from "@/lib/site/gallery-media";
import { GalleryVideo } from "./gallery-video";

type LightboxProps = {
  items: MediaItem[];
  // Index into items, or null when closed.
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
};

// Built on the native dialog element, which traps focus, closes on Escape and returns
// focus to the tile that opened it.
export function Lightbox({ items, index, onClose, onChange }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const item = index === null ? null : items[index];
  const url = item ? galleryMediaUrl(item.url) : null;
  const label = item ? galleryLabel(item) : "";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  function step(delta: number) {
    if (index === null) return;
    onChange((index + delta + items.length) % items.length);
  }

  return (
    <dialog
      ref={ref}
      aria-label="Gallery viewer"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      onKeyDown={(event) => {
        // Native video controls use arrow keys to seek or adjust volume; do not steal them.
        if (event.target instanceof HTMLVideoElement) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      className="m-auto max-h-[92vh] w-[min(92vw,56rem)] overflow-auto rounded-card bg-surface p-4 text-navy backdrop:bg-ink/80 sm:p-6"
    >
      {item && (
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-control bg-tint">
            {url && item.type === "video" ? (
              <GalleryVideo key={item.id + url} src={url} label={label} />
            ) : url && item.type === "image" ? (
              <Image
                src={url}
                alt={label}
                unoptimized={galleryImageUnoptimized(url)}
                fill
                sizes="90vw"
                className="object-contain"
              />
            ) : (
              <div
                data-testid="lightbox-placeholder"
                className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-tint to-tint-strong p-6 text-center"
              >
                Placeholder: {label}
              </div>
            )}
          </div>
          <p className="mt-4 text-lg" aria-live="polite">
            {label}
            <span className="ml-2 text-sm text-navy/80">
              {(index ?? 0) + 1} of {items.length}
            </span>
          </p>
          {item.type === "video" && url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm font-medium text-accent underline underline-offset-4"
            >
              Open video source
            </a>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => step(-1)}>
              Previous
            </Button>
            <Button variant="outline" onClick={() => step(1)}>
              Next
            </Button>
            <Button className="ml-auto" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
