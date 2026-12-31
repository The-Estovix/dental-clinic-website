"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updateAppointment } from "@/app/dashboard/(shell)/appointments/actions";
import { FormMessages } from "@/components/dashboard/cms/form-messages";
import { SubmitButton } from "@/components/dashboard/cms/submit-button";
import { valueOf } from "@/components/dashboard/cms/values";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { APPOINTMENT_STATUSES } from "@/lib/inbox/query";

export function AppointmentForm({
  id,
  status,
  internalNotes,
}: {
  id: string;
  status: string;
  internalNotes: string;
}) {
  const [state, action] = useActionState<CmsState, FormData>(
    updateAppointment,
    {},
  );
  const e = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={id} />
      <Card className="flex flex-col gap-5">
        <Select
          // React reads a select's defaultValue only when it mounts, and its post-save form reset
          // goes back to that first value. Remounting when the value changes keeps the dropdown on
          // what was saved, so a later notes-only save cannot silently undo the new status.
          key={valueOf(state, "status", status)}
          label="Status"
          name="status"
          defaultValue={valueOf(state, "status", status)}
          error={e.status}
          hint="Confirm only after arranging the visit with the patient. Changing this status does not book a time or send a message."
        >
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
        <Textarea
          key={valueOf(state, "internalNotes", internalNotes)}
          label="Internal notes"
          name="internalNotes"
          rows={5}
          defaultValue={valueOf(state, "internalNotes", internalNotes)}
          error={e.internalNotes}
          hint="Only the clinic team sees these."
        />
      </Card>
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-cloud/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>Save changes</SubmitButton>
        <Link
          href="/dashboard/appointments"
          className={buttonStyles({ variant: "outline" })}
        >
          Back to appointments
        </Link>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
