import Image from "next/image";
import { Section } from "@/components/ui/section";
import type { Branch } from "@/data/types";

/** The admin uploads branch photos; do not invent images or occupy space while empty. */
export function BranchPhotos({ branch }: { branch: Branch }) {
  if (branch.photoUrls.length === 0) return null;

  return (
    <Section tone="white" aria-labelledby="branch-photos">
      <h2 id="branch-photos" className="text-3xl sm:text-4xl">
        Clinic photos
      </h2>
      <ul
        className={`mt-8 grid gap-5 ${branch.photoUrls.length === 1 ? "max-w-2xl" : "sm:grid-cols-2 lg:grid-cols-3"}`}
      >
        {branch.photoUrls.map((url, index) => (
          <li
            key={url}
            className="relative aspect-[4/3] overflow-hidden rounded-card bg-tint"
          >
            <Image
              src={url}
              alt={`${branch.name} clinic photo ${index + 1}`}
              fill
              sizes={
                branch.photoUrls.length === 1
                  ? "(min-width: 768px) 42rem, 100vw"
                  : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              }
              className="object-cover"
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
