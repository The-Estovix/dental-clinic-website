import { describe, expect, it } from "vitest";
import { isPublicDashboardPath } from "../routes";

describe("isPublicDashboardPath", () => {
  it("allows only the sign-in, forgot and reset pages", () => {
    expect(isPublicDashboardPath("/dashboard/login")).toBe(true);
    expect(isPublicDashboardPath("/dashboard/forgot-password/")).toBe(true);
    expect(isPublicDashboardPath("/dashboard/reset-password")).toBe(true);
    expect(isPublicDashboardPath("/dashboard")).toBe(false);
    expect(isPublicDashboardPath("/dashboard/login/extra")).toBe(false);
    expect(isPublicDashboardPath("/dashboard/doctors")).toBe(false);
  });
});
