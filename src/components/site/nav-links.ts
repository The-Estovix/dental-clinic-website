// Homepage sections. The targets arrive across Phase 1B to 1D.
export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Treatments", href: "/#treatments" },
  { label: "Doctors", href: "/#doctors" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Contact", href: "/#contact" },
] as const;

export const bookingHref = "/book-appointment";

export type NavLink = (typeof navLinks)[number];

/** Only link to sections the published homepage can actually render. */
export function visibleNavLinks(content: {
  about: boolean;
  treatments: boolean;
  doctors: boolean;
  gallery: boolean;
}) {
  return navLinks.filter((link) => {
    switch (link.href) {
      case "/#about":
        return content.about;
      case "/#treatments":
        return content.treatments;
      case "/#doctors":
        return content.doctors;
      case "/#gallery":
        return content.gallery;
      default:
        return true;
    }
  });
}
