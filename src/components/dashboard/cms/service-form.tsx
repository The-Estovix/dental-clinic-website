"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveService } from "@/app/dashboard/(shell)/services/actions";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { CheckboxField } from "./checkbox-field";
import { CheckboxGroup } from "./checkbox-group";
import { FormMessages } from "./form-messages";
import { MediaField } from "./media-field";
import { SubmitButton } from "./submit-button";
import { valueOf } from "./values";

export type ServiceValues = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  subTreatments: string;
  imageUrl: string | null;
  isPublished: boolean;
  branchIds: string[];
};

export const emptyService: ServiceValues = {
  id: "",
  title: "",
  slug: "",
  shortDescription: "",
  longDescription: "",
  subTreatments: "",
  imageUrl: null,
  isPublished: true,
  branchIds: [],
};

type TextKey =
  | "id"
  | "title"
  | "slug"
  | "shortDescription"
  | "longDescription"
  | "subTreatments";

export function ServiceForm({
  saved,
  branches,
}: {
  saved: ServiceValues;
  branches: { id: string; label: string }[];
}) {
  const [state, action] = useActionState<CmsState, FormData>(saveService, {});
  const e = state.fieldErrors ?? {};
  const val = (name: TextKey) => valueOf(state, name, saved[name]);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={saved.id} />
      <Card className="flex flex-col gap-5">
        <Input
          label="Treatment name"
          name="title"
          defaultValue={val("title")}
          error={e.title}
        />
        <Input
          label="Web address"
          name="slug"
          defaultValue={val("slug")}
          error={e.slug}
          hint="Used in the treatment page link, like root-canal. Leave empty to make one from the name."
        />
        <Textarea
          label="Short description"
          name="shortDescription"
          rows={3}
          defaultValue={val("shortDescription")}
          error={e.shortDescription}
          hint="Shown on the treatment card."
        />
        <Textarea
          label="Full description"
          name="longDescription"
          rows={8}
          defaultValue={val("longDescription")}
          error={e.longDescription}
        />
        <Textarea
          label="Sub-treatments"
          name="subTreatments"
          rows={5}
          defaultValue={val("subTreatments")}
          error={e.subTreatments}
          hint="One per line, like “Name | Short description”. The description is optional."
        />
        <MediaField
          result={state}
          name="image"
          label="Image"
          kind="image"
          currentUrl={saved.imageUrl}
          error={e.image}
        />
      </Card>

      <Card>
        <CheckboxGroup
          legend="Branches that offer this treatment"
          name="branchIds"
          options={branches}
          selected={state.lists?.branchIds ?? saved.branchIds}
          emptyText="Add branches first, then choose where this treatment is offered."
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
        <SubmitButton>
          {saved.id ? "Save changes" : "Add treatment"}
        </SubmitButton>
        <Link
          href="/dashboard/services"
          className={buttonStyles({ variant: "outline" })}
        >
          Back to treatments
        </Link>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
