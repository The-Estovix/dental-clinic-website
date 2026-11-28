"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updateEnquiry } from "@/app/dashboard/(shell)/enquiries/actions";
import { FormMessages } from "@/components/dashboard/cms/form-messages";
import { SubmitButton } from "@/components/dashboard/cms/submit-button";
import { valueOf } from "@/components/dashboard/cms/values";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { ENQUIRY_STATUSES } from "@/lib/inbox/query";

export function EnquiryStatusForm({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const [state, action] = useActionState<CmsState, FormData>(updateEnquiry, {});

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={id} />
      <Card>
        <Select
          // See AppointmentForm: remount so the post-save form reset keeps the saved status.
          key={valueOf(state, "status", status)}
          label="Status"
          name="status"
          defaultValue={valueOf(state, "status", status)}
          error={state.fieldErrors?.status}
        >
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </Card>
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-cloud/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>Save changes</SubmitButton>
        <Link
          href="/dashboard/enquiries"
          className={buttonStyles({ variant: "outline" })}
        >
          Back to enquiries
        </Link>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
