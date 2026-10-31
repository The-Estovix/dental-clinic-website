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

// Hidden when there are no published branches.
export function BranchesSection({
  branches,
  servicesByBranch,
}: BranchesSectionProps) {
  if (branches.length === 0) return null;

  return (
    <Section id="branches" tone="white" className="scroll-mt-16">
      <h2 className="text-4xl sm:text-5xl">Our branches</h2>
      <ul className="mt-10 grid gap-6 lg:grid-cols-2">
        {branches.map((branch) => {
          const offered = servicesByBranch[branch.id] ?? [];
          return (
            <li key={branch.id}>
              <Card className="h-full bg-cloud">
                <h3 className="text-3xl">
                  <Link
                    href={`/branches/${branch.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {branch.name}
                  </Link>
                </h3>
                <p className="mt-3 text-navy/80">{branch.address}</p>
                <p className="mt-2">
                  {branch.phones.map((phone) => (
                    <a
                      key={phone}
                      href={telHref(phone)}
                      className="mr-4 underline underline-offset-4"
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
                      {offered.map((service) => (
                        <li
                          key={service.id}
                          className="rounded-full bg-ice px-3 py-1 text-sm"
                        >
                          {service.title}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <ButtonLink
                  href={branch.mapUrl}
                  variant="outline"
                  className="mt-6"
                >
                  Get directions
                </ButtonLink>
              </Card>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
