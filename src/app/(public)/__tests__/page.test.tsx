import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "../page";
import DesignSystemPage from "../design-system/page";

describe("Home page", () => {
  it("renders the clinic name as the main heading", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Diligent Dental Studio" }),
    ).toBeInTheDocument();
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
