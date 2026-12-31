import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SubmitButton } from "../submit-button";

describe("CMS submit readiness", () => {
  it("prevents submission before hydration", () => {
    expect(renderToString(<SubmitButton>Save</SubmitButton>)).toContain(
      "disabled",
    );
  });

  it("enables hydrated submission unless explicitly disabled", () => {
    const { rerender } = render(<SubmitButton>Save</SubmitButton>);
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    rerender(<SubmitButton disabled>Save</SubmitButton>);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });
});
