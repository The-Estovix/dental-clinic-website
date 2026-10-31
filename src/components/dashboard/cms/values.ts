import type { CmsState } from "@/lib/cms/types";

/** What to show in a field: the text just submitted if the save failed, otherwise the saved value. */
export function valueOf(state: CmsState, name: string, saved: string) {
  return state.values?.[name] ?? saved;
}
