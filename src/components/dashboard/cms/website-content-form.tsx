"use client";

import { useActionState } from "react";
import { saveWebsiteContent } from "@/app/dashboard/(shell)/website-content/actions";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { FormMessages } from "./form-messages";
import { MediaField } from "./media-field";
import { SubmitButton } from "./submit-button";
import { valueOf } from "./values";

export type WebsiteContentValues = {
  heroHeading: string;
  heroDescription: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  posterAlt: string;
  heroVideoUrl: string | null;
  heroMobileVideoUrl: string | null;
  heroPosterUrl: string | null;
  highlights: string;
  aboutHeading: string;
  aboutText: string;
};

export function WebsiteContentForm({ saved }: { saved: WebsiteContentValues }) {
  const [state, action] = useActionState<CmsState, FormData>(
    saveWebsiteContent,
    {},
  );
  const e = state.fieldErrors ?? {};
  const val = (name: keyof WebsiteContentValues) =>
    valueOf(state, name, (saved[name] as string) ?? "");

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <Card className="flex flex-col gap-5">
        <h2 className="font-serif text-2xl">Hero</h2>
        <Input
          label="Heading"
          name="heroHeading"
          defaultValue={val("heroHeading")}
          error={e.heroHeading}
          maxLength={120}
        />
        <Textarea
          label="Short description"
          name="heroDescription"
          defaultValue={val("heroDescription")}
          error={e.heroDescription}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Main button text"
            name="primaryLabel"
            defaultValue={val("primaryLabel")}
            error={e.primaryLabel}
          />
          <Input
            label="Main button goes to"
            name="primaryHref"
            defaultValue={val("primaryHref")}
            error={e.primaryHref}
            hint="For example /#appointment or https://…"
          />
          <Input
            label="Second button text"
            name="secondaryLabel"
            defaultValue={val("secondaryLabel")}
            error={e.secondaryLabel}
          />
          <Input
            label="Second button goes to"
            name="secondaryHref"
            defaultValue={val("secondaryHref")}
            error={e.secondaryHref}
          />
        </div>
        <MediaField
          name="heroVideo"
          label="Hero video (desktop)"
          kind="video"
          allowLink
          currentUrl={saved.heroVideoUrl}
          error={e.heroVideo}
        />
        <MediaField
          name="heroMobileVideo"
          label="Hero video (phones, optional smaller file)"
          kind="video"
          allowLink
          currentUrl={saved.heroMobileVideoUrl}
          error={e.heroMobileVideo}
        />
        <MediaField
          name="heroPoster"
          label="Poster image (shown while the video loads, and when video is off)"
          kind="image"
          currentUrl={saved.heroPosterUrl}
          error={e.heroPoster}
        />
        <Input
          label="Poster image description"
          name="posterAlt"
          defaultValue={val("posterAlt")}
          error={e.posterAlt}
          hint="Read aloud by screen readers."
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="font-serif text-2xl">Highlights</h2>
        <Textarea
          label="Highlights"
          name="highlights"
          rows={4}
          defaultValue={val("highlights")}
          error={e.highlights}
          hint="One per line, like “15+ | Years of care”. Only add facts that are verified. Leave empty to hide the strip."
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="font-serif text-2xl">About</h2>
        <Input
          label="Heading"
          name="aboutHeading"
          defaultValue={val("aboutHeading")}
          error={e.aboutHeading}
        />
        <Textarea
          label="Text"
          name="aboutText"
          rows={8}
          defaultValue={val("aboutText")}
          error={e.aboutText}
          hint="Leave a blank line between paragraphs."
        />
      </Card>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-cloud/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>Save changes</SubmitButton>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
