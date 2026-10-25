import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { MobileMenu } from "./mobile-menu";
import { bookingHref, navLinks } from "./nav-links";

export function Navbar({ clinicName }: { clinicName: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cloud/95 backdrop-blur">
      <Container className="relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="font-serif text-xl sm:text-2xl">
          {clinicName}
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm font-medium">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden lg:block">
          <ButtonLink href={bookingHref}>Book Appointment</ButtonLink>
        </div>
        <MobileMenu />
      </Container>
    </header>
  );
}
