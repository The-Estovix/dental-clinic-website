"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveTestimonial } from "@/app/dashboard/(shell)/testimonials/actions";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { CheckboxField } from "./checkbox-field";
import { FormMessages } from "./form-messages";
import { SubmitButton } from "./submit-button";
import { valueOf } from "./values";

export type TestimonialValues = {
  id: string;
  patientName: string;
  text: string;
  rating: string;
  source: string;
  isApproved: boolean;
};

export const emptyTestimonial: TestimonialValues = {
  id: "",
  patientName: "",
  text: "",
  rating: "5",
  source: "",
  isApproved: false,
};

type TextKey = "patientName" | "text" | "rating" | "source";

export function TestimonialForm({ saved }: { saved: TestimonialValues }) {
  const [state, action] = useActionState<CmsState, FormData>(
    saveTestimonial,
    {},
  );
  const e = state.fieldErrors ?? {};
  const val = (name: TextKey) => valueOf(state, name, saved[name]);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={saved.id} />
      <Card className="flex flex-col gap-5">
        <Input
          label="Patient name"
          name="patientName"
          defaultValue={val("patientName")}
          error={e.patientName}
        />
        <Textarea
          label="What the patient said"
          name="text"
          rows={5}
          defaultValue={val("text")}
          error={e.text}
          hint="Only add testimonials the patient has agreed to share."
        />
        <Select
          label="Rating"
          name="rating"
          defaultValue={val("rating")}
          error={e.rating}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "star" : "stars"}
            </option>
          ))}
        </Select>
        <Input
          label="Source"
          name="source"
          defaultValue={val("source")}
          error={e.source}
          hint="For example Google reviews."
        />
      </Card>

      <Card>
        <CheckboxField
          name="isApproved"
          label="Approved to show on the website"
          hint="Leave unticked to keep it hidden."
          defaultChecked={
            state.values ? state.values.isApproved === "on" : saved.isApproved
          }
        />
      </Card>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-cloud/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>
          {saved.id ? "Save changes" : "Add testimonial"}
        </SubmitButton>
        <Link
          href="/dashboard/testimonials"
          className={buttonStyles({ variant: "outline" })}
        >
          Back to testimonials
        </Link>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
