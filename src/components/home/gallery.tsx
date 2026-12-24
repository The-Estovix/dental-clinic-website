"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";
import type { MediaItem } from "@/data/types";
import {
  galleryImageUnoptimized,
  galleryLabel,
  galleryMediaUrl,
} from "@/lib/site/gallery-media";
import { Lightbox } from "./lightbox";

const ALL = "All";

// Hidden when there is no published media.
export function Gallery({ items }: { items: MediaItem[] }) {
  const [category, setCategory] = useState(ALL);
  const [openId, setOpenId] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  if (items.length === 0) return null;

  const categories = [ALL, ...new Set(items.map((item) => item.category))];
  const visible =
    category === ALL
      ? items
      : items.filter((item) => item.category === category);
  const openIndex =
    openId === null ? null : visible.findIndex((item) => item.id === openId);

  return (
    <Section id="gallery" tone="cloud" className="scroll-mt-16">
      <h2 className="text-3xl sm:text-4xl">Gallery</h2>

      <div
        role="group"
        aria-label="Filter gallery by category"
        className="mt-8 flex flex-wrap gap-2"
      >
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
            className={cn(
              "h-11 rounded-full border border-navy px-5 text-sm font-medium transition-colors",
              category === name ? "bg-navy text-cloud" : "hover:bg-tint",
            )}
          >
            {name}
          </button>
        ))}
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {visible.map((item) => {
          const url = galleryMediaUrl(item.url);
          const label = galleryLabel(item);
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setOpenId(item.id);
                }}
                aria-label={`Open ${label}`}
                aria-haspopup="dialog"
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-card bg-tint text-left shadow-card"
              >
                {item.type === "video" && url ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-tint to-tint-strong"
                  >
                    <span className="grid size-14 place-items-center rounded-full bg-navy text-white shadow-panel">
                      <Play
                        aria-hidden="true"
                        className="size-6 fill-current"
                      />
                    </span>
                  </span>
                ) : item.type === "image" && url ? (
                  <Image
                    src={url}
                    alt={label}
                    unoptimized={galleryImageUnoptimized(url)}
                    fill
                    sizes="(min-width: 1024px) 24rem, 45vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <span className="absolute inset-0 bg-gradient-to-br from-tint to-tint-strong" />
                )}
                <span className="absolute inset-x-0 bottom-0 bg-ink/70 px-3 py-2 text-sm text-cloud">
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Lightbox
        items={visible}
        opener={opener}
        index={openIndex !== null && openIndex >= 0 ? openIndex : null}
        onClose={() => setOpenId(null)}
        onChange={(next) => setOpenId(visible[next].id)}
      />
    </Section>
  );
}
