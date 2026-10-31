import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "../page";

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
