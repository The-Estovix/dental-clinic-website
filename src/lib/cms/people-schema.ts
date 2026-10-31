import { z } from "zod";

export const PERSON_TYPES = ["doctor", "staff"] as const;
export type PersonType = (typeof PERSON_TYPES)[number];

// Doctors and staff share the doctors table and differ only in `type`.
export const PERSON_LABELS: Record<
  PersonType,
  {
    singular: string;
    plural: string;
    path: string;
    roleLabel: string;
    roleHint: string;
  }
> = {
  doctor: {
    singular: "doctor",
    plural: "Doctors",
    path: "/dashboard/doctors",
    roleLabel: "Specialization",
    roleHint: "For example Orthodontics.",
  },
  staff: {
    singular: "staff member",
    plural: "Staff",
    path: "/dashboard/staff",
    roleLabel: "Role",
    roleHint: "For example Dental hygienist.",
  },
};

export const personSchema = z.object({
  type: z.enum(PERSON_TYPES),
  name: z.string().trim().min(2, "Enter the name").max(80),
  qualifications: z.string().trim().max(200, "Keep it under 200 characters"),
  specialization: z.string().trim().max(100, "Keep it under 100 characters"),
  bio: z.string().trim().max(2000, "Keep it under 2000 characters"),
  isPublished: z.boolean(),
  branchIds: z.array(z.uuid()),
});
