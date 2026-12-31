"use client";

import Link from "next/link";
import { useActionState } from "react";
import { savePerson } from "@/app/dashboard/(shell)/doctors/actions";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import { PERSON_LABELS, type PersonType } from "@/lib/cms/people-schema";
import type { CmsState } from "@/lib/cms/types";
import { CheckboxField } from "./checkbox-field";
import { CheckboxGroup } from "./checkbox-group";
import { FormMessages } from "./form-messages";
import { MediaField } from "./media-field";
import { SubmitButton } from "./submit-button";
import { valueOf } from "./values";

export type PersonValues = {
  id: string;
  name: string;
  qualifications: string;
  specialization: string;
  bio: string;
  photoUrl: string | null;
  isPublished: boolean;
  branchIds: string[];
};

export const emptyPerson: PersonValues = {
  id: "",
  name: "",
  qualifications: "",
  specialization: "",
  bio: "",
  photoUrl: null,
  isPublished: true,
  branchIds: [],
};

type TextKey = "name" | "qualifications" | "specialization" | "bio";

export function PersonForm({
  type,
  saved,
  branches,
}: {
  type: PersonType;
  saved: PersonValues;
  branches: { id: string; label: string }[];
}) {
  const labels = PERSON_LABELS[type];
  const [state, action] = useActionState<CmsState, FormData>(savePerson, {});
  const e = state.fieldErrors ?? {};
  const val = (name: TextKey) => valueOf(state, name, saved[name]);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={saved.id} />
      <input type="hidden" name="type" value={type} />
      <Card className="flex flex-col gap-5">
        <Input
          label="Name"
          name="name"
          defaultValue={val("name")}
          error={e.name}
        />
        <Input
          label="Qualifications"
          name="qualifications"
          defaultValue={val("qualifications")}
          error={e.qualifications}
          hint="For example BDS, MDS."
        />
        <Input
          label={labels.roleLabel}
          name="specialization"
          defaultValue={val("specialization")}
          error={e.specialization}
          hint={labels.roleHint}
        />
        <Textarea
          label="About"
          name="bio"
          rows={6}
          defaultValue={val("bio")}
          error={e.bio}
        />
        <MediaField
          result={state}
          name="photo"
          label="Photo"
          kind="image"
          currentUrl={saved.photoUrl}
          error={e.photo}
        />
      </Card>

      <Card>
        <CheckboxGroup
          legend="Works at"
          name="branchIds"
          options={branches}
          selected={state.lists?.branchIds ?? saved.branchIds}
          emptyText="Add branches first, then choose where they work."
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
          {saved.id ? "Save changes" : `Add ${labels.singular}`}
        </SubmitButton>
        <Link
          href={labels.path}
          className={buttonStyles({ variant: "outline" })}
        >
          Back to {labels.plural.toLowerCase()}
        </Link>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
