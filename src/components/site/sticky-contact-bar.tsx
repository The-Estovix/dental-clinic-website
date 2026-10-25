import { ButtonLink } from "@/components/ui/button";

type StickyContactBarProps = { phone: string; whatsapp: string };

// Mobile-only fallback while the booking form is not live: call or WhatsApp in one tap.
export function StickyContactBar({ phone, whatsapp }: StickyContactBarProps) {
  return (
    <div
      role="region"
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-line bg-cloud/95 p-3 backdrop-blur lg:hidden"
    >
      <ButtonLink href={phone} variant="outline" className="flex-1">
        Call
      </ButtonLink>
      <ButtonLink href={whatsapp} className="flex-1">
        WhatsApp
      </ButtonLink>
    </div>
  );
}
