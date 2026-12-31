import { z } from "zod";

export const timeSlots = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
] as const;

// Bookings refer to the clinics' local calendar day, even for overseas visitors or a UTC server.
export function todayISO(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

// Increment when the displayed notice or consent wording changes.
export const CONSENT_VERSION = "request-contact-v1";

export const CONSENT_TEXT =
  "I agree that Diligent Dental Studio may contact me about this request using the details I have given.";

// An unticked checkbox is missing from the submission, so the field is optional here.
export const consentField = z
  .string()
  .default("")
  .refine((value) => value === "on", "Please tick the box to continue");

// Shared by the booking form and the server-side booking handler.
export const appointmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name")
    .max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return (
        /^[\d\s+()-]+$/.test(value) &&
        digits.length >= 10 &&
        digits.length <= 13
      );
    }, "Enter a valid phone number, for example +91 98765 43210"),
  email: z.union([
    z.literal(""),
    z.email("Enter a valid email address").max(254, "Email is too long"),
  ]),
  branchId: z.string().min(1, "Choose a branch").max(36),
  serviceId: z.string().max(36),
  preferredDate: z
    .string()
    .refine(
      (value) => value === "" || z.iso.date().safeParse(value).success,
      "Enter a valid date",
    )
    .refine(
      (value) => value === "" || value >= todayISO(),
      "Choose today or a later date",
    ),
  preferredTime: z.enum(["", ...timeSlots.map((slot) => slot.value)]),
  message: z.string().trim().max(500, "Keep the message under 500 characters"),
  consent: consentField,
  // Honeypot: real visitors never see or fill this.
  website: z.string().max(0),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;

/** First message per field, or the parsed data. Shared by the booking and enquiry forms. */
export function validateWith<T extends z.ZodType>(
  schema: T,
  values: Record<string, string>,
) {
  const result = schema.safeParse(values);
  if (result.success) return { ok: true as const, data: result.data };
  const fieldErrors = z.flattenError(result.error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
  const errors: Record<string, string> = {};
  for (const [field, messages] of Object.entries(fieldErrors)) {
    if (messages?.[0]) errors[field] = messages[0];
  }
  return { ok: false as const, errors };
}

export function validateAppointment(values: Record<string, string>) {
  return validateWith(appointmentSchema, values);
}
