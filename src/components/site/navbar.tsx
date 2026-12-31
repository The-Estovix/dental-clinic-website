import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ScrollHeader } from "./scroll-header";
import { MobileMenu } from "./mobile-menu";
import { bookingHref, type NavLink } from "./nav-links";
import { NavLinksList } from "./nav-links-list";

export function Navbar({
  clinicName,
  logoUrl,
  links,
}: {
  clinicName: string;
  logoUrl?: string | null;
  links?: readonly NavLink[];
}) {
  return (
    <ScrollHeader>
      <Container className="relative flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 font-semibold tracking-tight text-xl sm:text-2xl"
        >
          {logoUrl && (
            <Image
              src={logoUrl}
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
            />
          )}
          {clinicName}
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <NavLinksList links={links} />
        </nav>
        <div className="hidden lg:block">
          <ButtonLink href={bookingHref}>Book Appointment</ButtonLink>
        </div>
        <MobileMenu links={links} />
      </Container>
    </ScrollHeader>
  );
}
