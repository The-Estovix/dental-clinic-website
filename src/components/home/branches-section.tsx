import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { telHref } from "@/data";
import type { Branch, Service } from "@/data/types";

type BranchesSectionProps = {
  branches: Branch[];
  servicesByBranch: Record<string, Service[]>;
};

// Columns follow the branch count (never more than 4 per row), so any number of branches fills the row.
// Full class names are written out so Tailwind can see them.
function gridClass(count: number) {
  if (count === 1) return "max-w-xl";
  if (count === 2) return "sm:grid-cols-2";
  if (count === 3) return "sm:grid-cols-2 lg:grid-cols-3";
  return "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
}

// Treatments shown on a card before "+N more", so cards stay the same height.
const MAX_CHIPS = 4;

// Hidden when there are no published branches.
export function BranchesSection({
  branches,
  servicesByBranch,
}: BranchesSectionProps) {
  if (branches.length === 0) return null;

  return (
    <Section id="branches" tone="white" className="scroll-mt-16">
      <h2 className="text-3xl sm:text-4xl">Our branches</h2>
      <ul className={`mt-10 grid gap-6 ${gridClass(branches.length)}`}>
        {branches.map((branch) => {
          const offered = servicesByBranch[branch.id] ?? [];
          return (
            <li key={branch.id}>
              <Card className="flex h-full flex-col bg-cloud">
                {branch.photoUrls[0] && (
                  <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-control bg-tint">
                    <Image
                      src={branch.photoUrls[0]}
                      alt={`${branch.name} clinic`}
                      fill
                      sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <h3 className="text-2xl sm:text-3xl">
                  <Link
                    href={`/branches/${branch.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {branch.name}
                  </Link>
                </h3>
                <p className="mt-3 text-navy/80">{branch.address}</p>
                <p className="mt-2 flex flex-col">
                  {branch.phones.map((phone) => (
                    <a
                      key={phone}
                      href={telHref(phone)}
                      className="w-fit underline underline-offset-4"
                    >
                      {phone}
                    </a>
                  ))}
                </p>
                <dl className="mt-3 text-sm text-navy/80">
                  {branch.openingHours.map((row) => (
                    <div key={row.days}>
                      <dt className="inline">{row.days}: </dt>
                      <dd className="inline">{row.hours}</dd>
                    </div>
                  ))}
                </dl>
                {offered.length > 0 && (
                  <>
                    <h4 className="mt-5 text-sm font-medium">
                      Treatments offered
                    </h4>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {offered.slice(0, MAX_CHIPS).map((service) => (
                        <li
                          key={service.id}
                          className="rounded-full bg-tint px-3 py-1 text-sm"
                        >
                          {service.title}
                        </li>
                      ))}
                      {offered.length > MAX_CHIPS && (
                        <li className="rounded-full bg-tint px-3 py-1 text-sm">
                          <Link
                            href={`/branches/${branch.slug}`}
                            className="underline-offset-4 hover:underline"
                          >
                            +{offered.length - MAX_CHIPS} more
                          </Link>
                        </li>
                      )}
                    </ul>
                  </>
                )}
                {branch.mapUrl && (
                  <div className="mt-auto pt-6">
                    <ButtonLink href={branch.mapUrl} variant="outline">
                      Get directions
                    </ButtonLink>
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
