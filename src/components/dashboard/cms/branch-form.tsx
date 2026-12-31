"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveBranch } from "@/app/dashboard/(shell)/branches/actions";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { CheckboxField } from "./checkbox-field";
import { CheckboxGroup } from "./checkbox-group";
import { FormMessages } from "./form-messages";
import { MAX_BRANCH_PHOTOS } from "@/lib/cms/catalog-schema";
import { MediaField } from "./media-field";
import { SubmitButton } from "./submit-button";
import { valueOf } from "./values";

export type BranchValues = {
  id: string;
  name: string;
  slug: string;
  address: string;
  phones: string;
  email: string;
  mapUrl: string;
  hours: string;
  photoUrls: string[];
  isPublished: boolean;
  serviceIds: string[];
};

export const emptyBranch: BranchValues = {
  id: "",
  name: "",
  slug: "",
  address: "",
  phones: "",
  email: "",
  mapUrl: "",
  hours: "",
  photoUrls: [],
  isPublished: true,
  serviceIds: [],
};

export function BranchForm({
  saved,
  services,
}: {
  saved: BranchValues;
  services: { id: string; label: string }[];
}) {
  const [state, action] = useActionState<CmsState, FormData>(saveBranch, {});
  const e = state.fieldErrors ?? {};
  const val = (
    name: Exclude<
      keyof BranchValues,
      "photoUrls" | "serviceIds" | "isPublished"
    >,
  ) => valueOf(state, name, saved[name]);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={saved.id} />
      <Card className="flex flex-col gap-5">
        <Input
          label="Branch name"
          name="name"
          defaultValue={val("name")}
          error={e.name}
        />
        <Input
          label="Web address"
          name="slug"
          defaultValue={val("slug")}
          error={e.slug}
          hint="Used in the branch page link, like kottayam. Leave empty to make one from the name."
        />
        <Textarea
          label="Address"
          name="address"
          rows={3}
          defaultValue={val("address")}
          error={e.address}
        />
        <Textarea
          label="Phone numbers"
          name="phones"
          rows={3}
          defaultValue={val("phones")}
          error={e.phones}
          hint="One per line."
        />
        <Input
          label="Email"
          name="email"
          type="email"
          defaultValue={val("email")}
          error={e.email}
        />
        <Input
          label="Map link"
          name="mapUrl"
          type="url"
          defaultValue={val("mapUrl")}
          error={e.mapUrl}
          hint="A Google Maps link starting with https://"
        />
        <Textarea
          label="Opening hours"
          name="hours"
          rows={4}
          defaultValue={val("hours")}
          error={e.hours}
          hint="One per line, like “Mon - Sat | 9:00 AM - 6:00 PM”."
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <h2 className="font-semibold tracking-tight text-2xl">Photos</h2>
        {saved.photoUrls.length > 0 && (
          <ul className="flex flex-wrap gap-4">
            {saved.photoUrls.map((url) => (
              <li key={url} className="flex flex-col gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt=""
                  className="h-24 w-24 rounded-control border border-line object-cover"
                />
                <CheckboxField name="removePhoto" value={url} label="Remove" />
              </li>
            ))}
          </ul>
        )}
        <MediaField
          result={state}
          maxFiles={MAX_BRANCH_PHOTOS}
          name="photos"
          label="Add photos"
          kind="image"
          multiple
          error={e.photos}
        />
      </Card>

      <Card className="flex flex-col gap-5">
        <CheckboxGroup
          legend="Treatments offered here"
          name="serviceIds"
          options={services}
          selected={state.lists?.serviceIds ?? saved.serviceIds}
          emptyText="Add treatments first, then choose which ones this branch offers."
        />
      </Card>

      <Card>
        <CheckboxField
          name="isPublished"
          label="Show on the website"
          hint="Leave unticked to keep it as a draft."
          defaultChecked={
            state.values ? state.values.isPublished === "on" : saved.isPublished
          }
        />
      </Card>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-cloud/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>{saved.id ? "Save changes" : "Add branch"}</SubmitButton>
        <Link
          href="/dashboard/branches"
          className={buttonStyles({ variant: "outline" })}
        >
          Back to branches
        </Link>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
