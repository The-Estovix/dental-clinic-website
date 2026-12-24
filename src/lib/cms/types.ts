import type { Database } from "@/lib/supabase/database.types";

export type TableName = keyof Database["public"]["Tables"];
export type Row<T extends TableName> = Database["public"]["Tables"][T]["Row"];

/** What every dashboard form action returns to useActionState. */
export type CmsState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Text the admin submitted, so a failed save does not wipe the form (React resets forms after an action). */
  values?: Record<string, string>;
  /** Multi-value relationship selections, including an intentionally empty selection. */
  lists?: Record<string, string[]>;
};

/** Tables the shared show/hide, delete and reorder actions may touch. */
export const MANAGED_TABLES = [
  "branches",
  "services",
  "doctors",
  "website_media",
  "testimonials",
] as const;
export type ManagedTable = (typeof MANAGED_TABLES)[number];

/** Testimonials are approved, everything else is published. */
export const VISIBILITY_COLUMN = {
  branches: "is_published",
  services: "is_published",
  doctors: "is_published",
  website_media: "is_published",
  testimonials: "is_approved",
} as const satisfies Record<ManagedTable, string>;
