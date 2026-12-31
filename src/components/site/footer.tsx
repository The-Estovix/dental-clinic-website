import { Clock, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { telHref } from "@/data";
import type { Branch, WebsiteSettings } from "@/data/types";
import { bookingHref, navLinks, type NavLink } from "./nav-links";

type FooterProps = {
  settings: WebsiteSettings;
  branches: Branch[];
  links?: readonly NavLink[];
};

export function Footer({ settings, branches, links = navLinks }: FooterProps) {
  const placeholder =
    settings.isPlaceholder || branches.some((branch) => branch.isPlaceholder);

  return (
    <footer
      id="contact"
      className="scroll-mt-16 bg-ink pb-28 pt-16 text-cloud lg:pb-12"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_repeat(3,1fr)] lg:gap-10">
          <div>
            {settings.logoUrl && (
              <Image
                src={settings.logoUrl}
                alt=""
                width={56}
                height={56}
                className="mb-4 h-14 w-14 rounded-control bg-cloud object-contain p-1"
              />
            )}
            <p className="text-2xl font-semibold tracking-tight">
              {settings.clinicName}
            </p>
            <p className="mt-2 text-cloud/75">{settings.tagline}</p>
            <Link
              href={bookingHref}
              className="mt-6 inline-flex h-11 items-center rounded-full bg-accent-bright px-6 text-sm font-medium text-ink transition-colors hover:bg-white"
            >
              Book Appointment
            </Link>
          </div>

          {branches.map((branch) => (
            <div key={branch.id}>
              <h2 className="text-lg font-semibold tracking-tight">
                {branch.name}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-cloud/80">
                <li className="flex gap-2.5">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-accent-bright"
                  />
                  <span>
                    {branch.address}
                    {!branch.isPlaceholder && branch.mapUrl && (
                      <a
                        href={branch.mapUrl}
                        className="mt-1 block text-cloud underline underline-offset-4 hover:text-accent-bright"
                      >
                        Get directions
                      </a>
                    )}
                  </span>
                </li>
                {!branch.isPlaceholder && branch.phones.length > 0 && (
                  <li className="flex gap-2.5">
                    <Phone
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-accent-bright"
                    />
                    <span className="flex flex-col">
                      {branch.phones.map((phone) => (
                        <a
                          key={phone}
                          href={telHref(phone)}
                          className="text-cloud hover:text-accent-bright"
                        >
                          {phone}
                        </a>
                      ))}
                    </span>
                  </li>
                )}
                {branch.openingHours.length > 0 && (
                  <li className="flex gap-2.5">
                    <Clock
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-accent-bright"
                    />
                    <dl>
                      {branch.openingHours.map((row) => (
                        <div key={row.days}>
                          <dt className="inline">{row.days}: </dt>
                          <dd className="inline">{row.hours}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-white/10 pt-6 text-sm text-cloud/70 lg:flex-row lg:items-start lg:justify-between">
          <div>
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
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-accent-bright">
                    {link.label}
                  </Link>
                </li>
              ))}
              {!settings.isPlaceholder && settings.social.instagram && (
                <li>
                  <a
                    href={settings.social.instagram}
                    className="hover:text-accent-bright"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {!settings.isPlaceholder && settings.social.facebook && (
                <li>
                  <a
                    href={settings.social.facebook}
                    className="hover:text-accent-bright"
                  >
                    Facebook
                  </a>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
