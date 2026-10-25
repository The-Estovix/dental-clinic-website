import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, ButtonLink } from "../button";
import { Input, Select, Textarea } from "../field";

describe("Button", () => {
  it("defaults to type=button so it never submits a form by accident", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute(
      "type",
      "button",
    );
  });

  it("calls onClick and ignores clicks when disabled", async () => {
    const onClick = vi.fn();
    render(
      <>
        <Button onClick={onClick}>Go</Button>
        <Button onClick={onClick} disabled>
          Stop
        </Button>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("ButtonLink", () => {
  it("renders a link to the given address", () => {
    render(<ButtonLink href="/contact">Contact</ButtonLink>);
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });
});

describe("form fields", () => {
  it("connects the label to the input", () => {
    render(<Input label="Full name" />);
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
  });

  it("exposes hint and error text to assistive technology", () => {
    render(<Input label="Phone" hint="We will call you." error="Required." />);
    const input = screen.getByLabelText("Phone");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("We will call you. Required.");
    expect(screen.getByRole("alert")).toHaveTextContent("Required.");
  });

  it("is valid when there is no error", () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText("Email")).toBeValid();
  });

  it("labels textareas and selects too", () => {
    render(
      <>
        <Textarea label="Message" />
        <Select label="Branch">
          <option>One</option>
        </Select>
      </>,
    );
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
    expect(screen.getByLabelText("Branch")).toBeInTheDocument();
  });
});
