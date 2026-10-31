import { updateTag } from "next/cache";
import { SITE_CACHE_TAG } from "./tags";

/** Call after any dashboard write that changes what visitors see. Server actions only. */
export function revalidateSite() {
  updateTag(SITE_CACHE_TAG);
}
