"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/dashboard/(shell)/settings/actions";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { CheckboxField } from "./checkbox-field";
import { FormMessages } from "./form-messages";
import { MediaField } from "./media-field";
import { SubmitButton } from "./submit-button";
import { valueOf } from "./values";

export type SettingsValues = {
  clinicName: string;
  tagline: string;
  email: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  seoTitle: string;
  seoDescription: string;
  logoUrl: string | null;
  seoImageUrl: string | null;
  confirmed: boolean;
};

export function SettingsForm({ saved }: { saved: SettingsValues }) {
  const [state, action] = useActionState<CmsState, FormData>(saveSettings, {});
  const e = state.fieldErrors ?? {};
  const val = (name: keyof SettingsValues) =>
    valueOf(state, name, (saved[name] as string) ?? "");

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <Card className="flex flex-col gap-5">
        <h2 className="font-semibold tracking-tight text-2xl">Clinic</h2>
        <Input
          label="Clinic name"
          name="clinicName"
          defaultValue={val("clinicName")}
          error={e.clinicName}
        />
        <Input
          label="Tagline"
          name="tagline"
          defaultValue={val("tagline")}
          error={e.tagline}
        />
        <MediaField
          result={state}
          name="logo"
          label="Logo"
          kind="image"
          currentUrl={saved.logoUrl}
          error={e.logo}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="font-semibold tracking-tight text-2xl">
          Contact and social
        </h2>
        <p className="text-sm text-navy/80">
          Phone numbers, addresses and opening hours are set for each branch.
        </p>
        <Input
          label="Email"
          name="email"
          type="email"
          defaultValue={val("email")}
          error={e.email}
        />
        <Input
          label="WhatsApp number"
          name="whatsappNumber"
          inputMode="tel"
          defaultValue={val("whatsappNumber")}
          error={e.whatsappNumber}
          hint="With the country code, for example 91 98765 43210."
        />
        <Input
          label="Instagram link"
          name="instagramUrl"
          type="url"
          defaultValue={val("instagramUrl")}
          error={e.instagramUrl}
        />
        <Input
          label="Facebook link"
          name="facebookUrl"
          type="url"
          defaultValue={val("facebookUrl")}
          error={e.facebookUrl}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="font-semibold tracking-tight text-2xl">
          Search and sharing defaults
        </h2>
        <Input
          label="Page title"
          name="seoTitle"
          defaultValue={val("seoTitle")}
          error={e.seoTitle}
          hint="Up to 70 characters."
        />
        <Textarea
          label="Page description"
          name="seoDescription"
          rows={3}
          defaultValue={val("seoDescription")}
          error={e.seoDescription}
          hint="Up to 160 characters."
        />
        <MediaField
          result={state}
          name="seoImage"
          label="Sharing image"
          kind="image"
          currentUrl={saved.seoImageUrl}
          error={e.seoImage}
        />
      </Card>

      <Card>
        <CheckboxField
          name="confirmed"
          label="These details are confirmed by the clinic"
          hint="Leave unticked while any value is still a placeholder."
          defaultChecked={
            state.values ? state.values.confirmed === "on" : saved.confirmed
          }
        />
      </Card>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-cloud/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>Save changes</SubmitButton>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
