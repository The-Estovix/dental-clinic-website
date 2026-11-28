import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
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
  return {
    title: found.service.title,
    description: found.service.shortDescription,
  };
}

export default async function TreatmentPage(
  props: PageProps<"/treatments/[slug]">,
) {
  const { slug } = await props.params;
  const found = await getServiceBySlug(slug);
  if (!found) notFound();
  const { service, details, branches } = found;
  const paragraphs = details.longDescription
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main id="main" className="flex-1">
      <Section tone="cloud">
        <p className="text-sm">
          <Link href="/#treatments" className="underline underline-offset-4">
            All treatments
          </Link>
        </p>
        <h1 className="mt-4 text-4xl sm:text-5xl">{service.title}</h1>
        <p className="mt-4 max-w-prose text-lg text-navy/80">
          {service.shortDescription}
        </p>
        {paragraphs.map((text) => (
          <p key={text} className="mt-4 max-w-prose text-navy/80">
            {text}
          </p>
        ))}
        {service.imageUrl && (
          <div className="relative mt-8 aspect-[3/2] max-w-2xl overflow-hidden rounded-card bg-gradient-to-br from-tint to-tint-strong">
            <Image
              src={service.imageUrl}
              alt={service.title}
              fill
              priority
              sizes="(min-width: 768px) 42rem, 100vw"
              className="object-cover"
            />
          </div>
        )}
        <ButtonLink
          href={`/book-appointment?treatment=${service.slug}`}
          className="mt-8"
        >
          Book an appointment
        </ButtonLink>
      </Section>

      {details.subTreatments.length > 0 && (
        <Section tone="white">
          <h2 className="text-3xl sm:text-4xl">What this includes</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {details.subTreatments.map((sub) => (
              <li key={sub.title}>
                <p className="text-xl">{sub.title}</p>
                {sub.description && (
                  <p className="text-navy/80">{sub.description}</p>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {branches.length > 0 && (
        <Section tone="cloud">
          <h2 className="text-3xl sm:text-4xl">Available at</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {branches.map((branch) => (
              <li key={branch.id}>
                <Link
                  href={`/branches/${branch.slug}`}
                  className="inline-block rounded-full bg-tint px-4 py-2 transition hover:bg-tint-strong"
                >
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
