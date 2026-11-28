import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { telHref } from "@/data";
import type { Branch, WebsiteSettings } from "@/data/types";
import { navLinks } from "./nav-links";

type FooterProps = { settings: WebsiteSettings; branches: Branch[] };

export function Footer({ settings, branches }: FooterProps) {
  const placeholder =
    settings.isPlaceholder || branches.some((branch) => branch.isPlaceholder);

  return (
    <footer
      id="contact"
      className="scroll-mt-16 bg-ink pb-28 pt-16 text-cloud lg:pb-16"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr_1fr]">
          <div>
            {settings.logoUrl && (
              <Image
                src={settings.logoUrl}
                alt=""
                width={56}
                height={56}
                className="mb-3 h-14 w-14 rounded-control bg-cloud object-contain p-1"
              />
            )}
            <p className="font-semibold tracking-tight text-3xl">
              {settings.clinicName}
            </p>
            <p className="mt-2 text-cloud/80">{settings.tagline}</p>
            <ul className="mt-6 flex gap-5 text-sm">
              <li>
                <a
                  href={settings.social.instagram}
                  className="underline underline-offset-4"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href={settings.social.facebook}
                  className="underline underline-offset-4"
                >
                  Facebook
                </a>
              </li>
            </ul>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {branches.map((branch) => (
              <div key={branch.id}>
                <h2 className="font-semibold tracking-tight text-xl">
                  {branch.name}
                </h2>
                <p className="mt-2 text-sm text-cloud/80">{branch.address}</p>
                <ul className="mt-2 text-sm">
                  {branch.phones.map((phone) => (
                    <li key={phone}>
                      <a href={telHref(phone)} className="underline">
                        {phone}
                      </a>
                    </li>
                  ))}
                </ul>
                <dl className="mt-2 text-sm text-cloud/80">
                  {branch.openingHours.map((row) => (
                    <div key={row.days}>
                      <dt className="inline">{row.days}: </dt>
                      <dd className="inline">{row.hours}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  href={branch.mapUrl}
                  className="mt-2 inline-block text-sm underline underline-offset-4"
                >
                  Get directions
                </a>
              </div>
            ))}
          </div>

          <nav aria-label="Footer">
            <h2 className="font-semibold tracking-tight text-xl">Explore</h2>
            <ul className="mt-2 flex flex-col gap-1 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 border-t border-cloud/20 pt-6 text-sm text-cloud/70">
          <p>
            &copy; {new Date().getFullYear()} {settings.clinicName}
          </p>
          {placeholder && (
            <p className="mt-1" data-testid="placeholder-note">
              Placeholder content: phone numbers, email and map links are not
              confirmed yet.
            </p>
          )}
        </div>
      </Container>
    </footer>
  );
}
