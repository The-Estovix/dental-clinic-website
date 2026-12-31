"use client";

import { useActionState } from "react";
import { saveWebsiteContent } from "@/app/dashboard/(shell)/website-content/actions";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import { MAX_HERO_VIDEOS } from "@/lib/cms/settings-schema";
import { parseVideoEmbed } from "@/lib/cms/video-embed";
import type { CmsState } from "@/lib/cms/types";
import { CheckboxField } from "./checkbox-field";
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
  heroVideoUrls: string[];
  heroPosterUrl: string | null;
  highlights: string;
  clinicFeatures: string;
  whyChoosePoints: string;
  aboutHeading: string;
  aboutText: string;
};

/** The videos already saved (each with a Remove tick), then a place to add more. They play in this order. */
function HeroVideos({
  name,
  label,
  urls,
  error,
  result,
}: {
  name: string;
  label: string;
  urls: string[];
  error?: string;
  result: CmsState;
}) {
  return (
    <div className="flex flex-col gap-3">
      {urls.length > 0 && (
        <ul className="flex flex-wrap gap-4">
          {urls.map((url, i) => {
            const embed = parseVideoEmbed(url);
            return (
              <li key={url} className="flex flex-col gap-2">
                {embed ? (
                  <div className="flex h-24 w-40 flex-col items-center justify-center gap-1 rounded-control border border-line bg-tint p-2 text-center text-xs text-navy">
                    <span className="font-medium">
                      {embed.kind === "youtube" ? "YouTube" : "Instagram"} video{" "}
                      {i + 1}
                    </span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      Open link
                    </a>
                  </div>
                ) : (
                  <video
                    src={url}
                    muted
                    preload="metadata"
                    aria-label={`Video ${i + 1}`}
                    className="h-24 rounded-control border border-line"
                  />
                )}
                <CheckboxField
                  name={`${name}Remove`}
                  value={url}
                  label={`Remove video ${i + 1}`}
                />
              </li>
            );
          })}
        </ul>
      )}
      <MediaField
        result={result}
        maxFiles={MAX_HERO_VIDEOS}
        name={name}
        label={`${label}, up to ${MAX_HERO_VIDEOS}`}
        kind="video"
        allowLink
        multiple
        error={error}
      />
      <p className="text-sm text-navy/70">
        Videos play one after another in this order, then start again. New ones
        are added at the end. You can paste a YouTube or Instagram video link
        too. Instagram videos play for 20 seconds each.
      </p>
    </div>
  );
}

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
        <h2 className="font-semibold tracking-tight text-2xl">Hero</h2>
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
            hint="For example /book-appointment or https://…"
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
        <HeroVideos
          result={state}
          name="heroVideo"
          label="Hero videos"
          urls={saved.heroVideoUrls}
          error={e.heroVideo}
        />
        <MediaField
          result={state}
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
        <h2 className="font-semibold tracking-tight text-2xl">Highlights</h2>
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
        <h2 className="font-semibold tracking-tight text-2xl">
          Clinic features and reasons to choose us
        </h2>
        <Textarea
          label="Feature cards"
          name="clinicFeatures"
          rows={5}
          defaultValue={val("clinicFeatures")}
          error={e.clinicFeatures}
          hint="One confirmed title | description per line (up to 6). Leave blank to hide. Do not enter unverified clinical or price claims."
        />
        <Textarea
          label="Why choose us"
          name="whyChoosePoints"
          rows={5}
          defaultValue={val("whyChoosePoints")}
          error={e.whyChoosePoints}
          hint="One confirmed fact per line (up to 8). Leave blank to hide."
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="font-semibold tracking-tight text-2xl">About</h2>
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
