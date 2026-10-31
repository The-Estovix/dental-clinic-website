import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "../page";
import DesignSystemPage from "../design-system/page";

describe("Home page", () => {
  it("renders the hero, about section and hides the empty highlights strip", async () => {
    render(await Home());
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Gentle, specialist dental care.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Care that takes its time",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Highlights")).not.toBeInTheDocument();
  });
});

describe("Design system preview", () => {
  it("renders the main heading and every form control with a label", () => {
    render(<DesignSystemPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Design system" }),
    ).toBeInTheDocument();
    for (const label of ["Full name", "Phone", "Email", "Branch", "Message"]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
  });
});
