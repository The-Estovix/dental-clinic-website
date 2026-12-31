import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BranchPhotos } from "@/components/home/branch-photos";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { telHref } from "@/data";
import {
  branchStructuredData,
  breadcrumbStructuredData,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/site/seo";
import { getBranchBySlug } from "@/lib/site/queries";

// Pages are built on first visit, then cached until a dashboard save expires the site tag.
// Being prerenderable is also what lets an unknown slug answer with a real 404 status.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata(
  props: PageProps<"/branches/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const found = await getBranchBySlug(slug);
  if (!found) return { title: "Branch not found", robots: { index: false } };
  return pageMetadata(found.settings, {
    path: `/branches/${found.branch.slug}`,
    title: `${found.branch.name} | ${found.settings.clinicName}`,
    description: `${found.branch.name}: address, opening hours and treatments. ${found.branch.address}`,
    imageUrl: found.branch.photoUrls[0],
    isPlaceholder: found.branch.isPlaceholder,
  });
}

export default async function BranchPage(props: PageProps<"/branches/[slug]">) {
  const { slug } = await props.params;
  const found = await getBranchBySlug(slug);
  if (!found) notFound();
  const { branch, services, doctors, settings } = found;
  const structuredData = branchStructuredData(settings, branch);
  const breadcrumbs = breadcrumbStructuredData(settings, {
    path: `/branches/${branch.slug}`,
    title: branch.name,
    isPlaceholder: branch.isPlaceholder,
  });

  return (
    <main id="main" className="flex-1">
      {breadcrumbs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
        />
      )}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
      )}
      <Section tone="cloud">
        <p className="text-sm">
          <Link href="/#branches" className="underline underline-offset-4">
            All branches
          </Link>
        </p>
        <h1 className="mt-4 text-4xl sm:text-5xl">{branch.name}</h1>
        <p className="mt-4 max-w-prose text-lg text-navy/80">
          {branch.address}
        </p>
        <p className="mt-3">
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
        {branch.openingHours.length > 0 && (
          <dl className="mt-6 text-navy/80">
            {branch.openingHours.map((row) => (
              <div key={row.days}>
                <dt className="inline font-medium">{row.days}: </dt>
                <dd className="inline">{row.hours}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {branch.mapUrl && (
            <ButtonLink href={branch.mapUrl} variant="outline">
              Get directions
            </ButtonLink>
          )}
          <ButtonLink href={`/book-appointment?branch=${branch.slug}`}>
            Book an appointment
          </ButtonLink>
        </div>
      </Section>

      <BranchPhotos branch={branch} />

      {services.length > 0 && (
        <Section tone="white">
          <h2 className="text-3xl sm:text-4xl">Treatments offered here</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {services.map((service) => (
              <li key={service.id}>
                <Link
                  href={`/treatments/${service.slug}`}
                  className="inline-block rounded-full bg-tint px-4 py-2 transition hover:bg-tint-strong"
                >
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {doctors.length > 0 && (
        <Section tone="cloud">
          <h2 className="text-3xl sm:text-4xl">Doctors at this branch</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {doctors.map((doctor) => (
              <li key={doctor.id}>
                <p className="text-xl">{doctor.name}</p>
                <p className="text-navy/80">
                  {doctor.qualifications}
                  {doctor.specialization && `, ${doctor.specialization}`}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </main>
  );
}
