import type { Metadata } from "next";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Section } from "@/components/ui/section";

// Temporary Phase 0 preview. Remove before launch.
export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colors = [
  { name: "Ink", token: "bg-ink", hex: "#021024" },
  { name: "Navy", token: "bg-navy", hex: "#052659" },
  { name: "Steel", token: "bg-steel", hex: "#5483B3" },
  { name: "Mist", token: "bg-mist", hex: "#7DA0CA" },
  { name: "Ice", token: "bg-ice", hex: "#C1E8FF" },
  { name: "Cloud", token: "bg-cloud", hex: "#F4FAFF" },
];

export default function DesignSystemPage() {
  return (
    <main id="main">
      <Section tone="white">
        <h1 className="text-5xl sm:text-6xl">Design system</h1>
        <p className="mt-4 max-w-prose text-lg text-navy/80">
          Direction C layout with the client blue palette. This page is a
          temporary preview of the building blocks used across the website.
        </p>
      </Section>

      <Section>
        <h2 className="text-3xl">Colors</h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map((c) => (
            <li key={c.name}>
              <div
                className={`${c.token} h-24 rounded-card border border-line`}
                role="img"
                aria-label={`${c.name} swatch`}
              />
              <p className="mt-2 font-medium">{c.name}</p>
              <p className="text-sm text-navy/70">{c.hex}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="white">
        <h2 className="text-3xl">Type</h2>
        <div className="mt-8 space-y-6">
          <p className="font-serif text-6xl leading-none">
            Counting smiles ahead
          </p>
          <h2 className="text-4xl">Heading two, DM Serif Display</h2>
          <h3 className="text-2xl">Heading three, DM Serif Display</h3>
          <p className="max-w-prose text-lg">
            Body text uses DM Sans at a comfortable size and line height, so
            patients can read treatment details and branch information easily on
            any screen.
          </p>
          <p className="max-w-prose text-sm text-navy/70">
            Small text for hints, captions and legal lines.
          </p>
        </div>
      </Section>

      <Section>
        <h2 className="text-3xl">Buttons</h2>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <ButtonLink href="#book" size="lg">
            Book an appointment
          </ButtonLink>
          <ButtonLink href="#treatments" variant="outline" size="lg">
            Explore treatments
          </ButtonLink>
          <Button variant="soft">Soft</Button>
          <Button>Primary</Button>
          <Button variant="outline">Outline</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section tone="white">
        <h2 className="text-3xl">Cards and form fields</h2>
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <Card className="bg-cloud shadow-none">
            <h3 className="text-2xl">Branch card</h3>
            <p className="mt-3 text-navy/80">
              Cards group related content. This one uses the cloud tone on a
              white section.
            </p>
          </Card>
          <Card>
            <form className="grid gap-5" aria-label="Sample form">
              <Input
                label="Full name"
                name="name"
                autoComplete="name"
                placeholder="Your name"
              />
              <Input
                label="Phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                hint="We will call to confirm your visit."
              />
              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue="not-an-email"
                error="Enter an email address like name@example.com."
              />
              <Select label="Branch" name="branch" defaultValue="">
                <option value="" disabled>
                  Choose a branch
                </option>
                <option>Sample branch one</option>
                <option>Sample branch two</option>
              </Select>
              <Textarea label="Message" name="message" />
              <Button type="submit">Send request</Button>
            </form>
          </Card>
        </div>
      </Section>
    </main>
  );
}
