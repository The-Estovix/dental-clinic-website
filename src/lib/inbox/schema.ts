import { z } from "zod";
import { APPOINTMENT_STATUSES, ENQUIRY_STATUSES } from "./query";

const values = <T extends readonly { value: string }[]>(list: T) =>
  list.map((s) => s.value) as [string, ...string[]];

export const appointmentUpdateSchema = z.object({
  status: z.enum(values(APPOINTMENT_STATUSES), "Choose a status"),
  internalNotes: z.string().max(2000, "Keep notes under 2000 characters"),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(values(ENQUIRY_STATUSES), "Choose a status"),
});
