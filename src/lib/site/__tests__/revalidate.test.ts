import { describe, expect, it, vi } from "vitest";

const { updateTag } = vi.hoisted(() => ({ updateTag: vi.fn() }));
vi.mock("next/cache", () => ({ updateTag }));

import { revalidateSite } from "../revalidate";
import { SITE_CACHE_TAG } from "../tags";

describe("revalidateSite", () => {
  it("expires the tag that every public read carries", () => {
    revalidateSite();
    expect(updateTag).toHaveBeenCalledWith(SITE_CACHE_TAG);
  });
});
