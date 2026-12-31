import { z } from "zod";
import { consentField, validateWith } from "./appointment-schema";

const phone = z
  .string()
  .trim()
  .max(30, "Phone number is too long")
  .refine((value) => {
    if (value === "") return true;
    const digits = value.replace(/\D/g, "");
    return (
      /^[\d\s+()-]+$/.test(value) && digits.length >= 10 && digits.length <= 13
    );
  }, "Enter a valid phone number, for example +91 98765 43210");

export const enquirySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your full name")
      .max(80, "Name is too long"),
    phone,
    email: z.union([
      z.literal(""),
      z.email("Enter a valid email address").max(254, "Email is too long"),
    ]),
    branchId: z.string().max(36),
    message: z
      .string()
      .trim()
      .min(1, "Write a message")
      .max(1000, "Keep the message under 1000 characters"),
    consent: consentField,
    // Honeypot: real visitors never see or fill this.
    website: z.string().max(0),
  })
  // An enquiry needs some way to reach the sender (also enforced by the database).
  .refine((value) => value.phone !== "" || value.email !== "", {
    path: ["phone"],
    message: "Give a phone number or an email so we can reply",
  });

export type EnquiryInput = z.infer<typeof enquirySchema>;

export function validateEnquiry(values: Record<string, string>) {
  return validateWith(enquirySchema, values);
}
