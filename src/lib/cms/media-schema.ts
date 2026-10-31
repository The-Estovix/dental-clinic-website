import { z } from "zod";

export const mediaSchema = z.object({
  type: z.enum(["image", "video"]),
  category: z
    .string()
    .trim()
    .min(1, "Enter a category, like Clinic or Smile makeovers")
    .max(40, "Keep it under 40 characters"),
  caption: z.string().trim().max(200, "Keep it under 200 characters"),
  branchId: z.union([z.literal(""), z.uuid()]),
  isPublished: z.boolean(),
});

export const testimonialSchema = z.object({
  patientName: z.string().trim().min(2, "Enter the patient's name").max(80),
  text: z
    .string()
    .trim()
    .min(10, "Enter what the patient said")
    .max(1000, "Keep it under 1000 characters"),
  rating: z
    .string()
    .regex(/^[1-5]$/, "Choose a rating from 1 to 5")
    .transform(Number),
  source: z.string().trim().max(60, "Keep it under 60 characters"),
  isApproved: z.boolean(),
});
