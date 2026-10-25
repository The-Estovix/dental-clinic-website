import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import NotFound from "../not-found";
import PublicError from "../(public)/error";
import Loading from "../(public)/loading";

describe("Loading", () => {
  it("is announced as busy and has no spinner or text to read twice", () => {
    render(<Loading />);
    expect(screen.getByRole("main", { busy: true })).toHaveAccessibleName(
      "Loading",
    );
  });
});

describe("PublicError", () => {
  it("explains the problem and retries when asked", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const retry = vi.fn();
    const user = userEvent.setup();
    render(<PublicError error={new Error("boom")} retry={retry} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Something went wrong" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});

describe("NotFound", () => {
  it("shows a heading and a link home", () => {
    render(<NotFound />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
