import { ArrowLeft, CircleCheck, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import {
  breadcrumbStructuredData,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/site/seo";
import { getServiceBySlug } from "@/lib/site/queries";

// Pages are built on first visit, then cached until a dashboard save expires the site tag.
// Being prerenderable is also what lets an unknown slug answer with a real 404 status.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata(
  props: PageProps<"/treatments/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const found = await getServiceBySlug(slug);
  if (!found) return { title: "Treatment not found", robots: { index: false } };
  return pageMetadata(found.settings, {
    path: `/treatments/${found.service.slug}`,
    title: `${found.service.title} | ${found.settings.clinicName}`,
    description: found.service.shortDescription,
    imageUrl: found.service.imageUrl,
    isPlaceholder: found.service.isPlaceholder,
  });
}

export default async function TreatmentPage(
  props: PageProps<"/treatments/[slug]">,
) {
  const { slug } = await props.params;
  const found = await getServiceBySlug(slug);
  if (!found) notFound();
  const { service, details, branches, settings } = found;
  const breadcrumbs = breadcrumbStructuredData(settings, {
    path: `/treatments/${service.slug}`,
    title: service.title,
    isPlaceholder: service.isPlaceholder,
  });
  const paragraphs = details.longDescription
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main id="main" className="flex-1">
      {breadcrumbs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
        />
      )}
      <Section tone="cloud">
        <Link
          href="/#treatments"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          All treatments
        </Link>

        {/* Text on one side, image on the other, so both are in view together. */}
        <div
          className={
            service.imageUrl
              ? "mt-6 grid items-start gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14"
              : "mt-6"
          }
        >
          <div>
            <h1 className="text-4xl sm:text-5xl">{service.title}</h1>
            <p className="mt-4 max-w-prose text-lg text-navy">
              {service.shortDescription}
            </p>
            {paragraphs.map((text) => (
              <p key={text} className="mt-4 max-w-prose text-navy/80">
                {text}
              </p>
            ))}
            <ButtonLink
              href={`/book-appointment?treatment=${service.slug}`}
              size="lg"
              className="mt-8"
            >
              Book an appointment
            </ButtonLink>
          </div>
          {service.imageUrl && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-tint shadow-lift lg:sticky lg:top-24 lg:aspect-[4/5]">
              <Image
                src={service.imageUrl}
                alt={service.title}
                fill
                priority
                sizes="(min-width: 1024px) 34rem, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </Section>

      {details.subTreatments.length > 0 && (
        <Section tone="white">
          <h2 className="text-2xl sm:text-3xl">What this includes</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {details.subTreatments.map((sub) => (
              <li
                key={sub.title}
                className="flex items-start gap-3 rounded-card bg-surface p-5 shadow-card"
              >
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-accent"
                />
                <div>
                  <p className="text-lg font-medium">{sub.title}</p>
                  {sub.description && (
                    <p className="mt-1 text-navy/80">{sub.description}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {branches.length > 0 && (
        <Section tone="cloud">
          <h2 className="text-2xl sm:text-3xl">Available at</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {branches.map((branch) => (
              <li key={branch.id}>
                <Link
                  href={`/branches/${branch.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 shadow-card transition hover:shadow-lift"
                >
                  <MapPin aria-hidden="true" className="size-4 text-accent" />
                  {branch.name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </main>
  );
}
