import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { getBranches, getMedia, getTestimonials } from "@/data";
import type { Testimonial } from "@/data/types";
import { AppointmentForm } from "../appointment-form";
import { Gallery } from "../gallery";
import { Testimonials } from "../testimonials";

// jsdom does not implement the dialog methods.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

describe("Gallery", () => {
  const items = getMedia();

  it("filters tiles by category", async () => {
    const user = userEvent.setup();
    render(<Gallery items={items} />);
    expect(screen.getAllByRole("button", { name: /^Open / })).toHaveLength(
      items.length,
    );

    await user.click(screen.getByRole("button", { name: "Smiles" }));
    expect(screen.getByRole("button", { name: "Smiles" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByRole("button", { name: /^Open / })).toHaveLength(
      items.filter((item) => item.category === "Smiles").length,
    );
  });

  it("opens the lightbox, steps through items and closes", async () => {
    const user = userEvent.setup();
    render(<Gallery items={items} />);
    await user.click(
      screen.getByRole("button", { name: `Open ${items[0].caption}` }),
    );
    const dialog = screen.getByRole("dialog", { name: "Gallery viewer" });
    expect(dialog).toHaveTextContent(`1 of ${items.length}`);
    expect(dialog).toHaveTextContent(items[0].caption);

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(dialog).toHaveTextContent(`2 of ${items.length}`);

    await user.click(screen.getByRole("button", { name: "Previous" }));
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(dialog).toHaveTextContent(`${items.length} of ${items.length}`);

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(dialog).not.toHaveAttribute("open");
  });

  it("renders nothing when there is no media", () => {
    const { container } = render(<Gallery items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("Testimonials", () => {
  it("is hidden while the placeholder list is empty", () => {
    expect(getTestimonials()).toHaveLength(0);
    const { container } = render(<Testimonials items={getTestimonials()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows supplied testimonials", () => {
    const item: Testimonial = {
      id: "t1",
      patientName: "A. Patient",
      text: "Very gentle care.",
      rating: 5,
      source: "",
      isApproved: true,
      sortOrder: 1,
    };
    render(<Testimonials items={[item]} />);
    expect(screen.getByText("Very gentle care.")).toBeInTheDocument();
    expect(screen.getByText("A. Patient")).toBeInTheDocument();
  });
});

describe("AppointmentForm", () => {
  const branches = getBranches();

  it("labels every control", () => {
    render(<AppointmentForm branches={branches} />);
    for (const label of [
      "Full name",
      "Phone",
      "Email (optional)",
      "Branch",
      "Preferred date (optional)",
      "Preferred time (optional)",
      "Message (optional)",
    ]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
  });

  it("shows errors, marks fields invalid and focuses the first one", async () => {
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    await user.click(
      screen.getByRole("button", { name: "Request appointment" }),
    );

    expect(screen.getByLabelText("Full name")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByText("Enter your full name")).toBeInTheDocument();
    expect(
      screen.getByText("Choose a branch", { selector: "p" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toHaveFocus();
  });

  it("shows a success state without claiming the request was sent", async () => {
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    await user.type(screen.getByLabelText("Full name"), "Asha Nair");
    await user.type(screen.getByLabelText("Phone"), "9876543210");
    await user.selectOptions(screen.getByLabelText("Branch"), branches[0].id);
    await user.click(
      screen.getByRole("button", { name: "Request appointment" }),
    );

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Thank you, Asha Nair");
    expect(status).toHaveTextContent("nothing has been sent");
    expect(status).toHaveFocus();

    await user.click(
      screen.getByRole("button", { name: "Fill in another request" }),
    );
    expect(screen.getByLabelText("Full name")).toHaveValue("");
  });

  it("shows the treatment field only when services are supplied", () => {
    const { rerender } = render(<AppointmentForm branches={branches} />);
    expect(screen.queryByLabelText("Treatment (optional)")).toBeNull();
    rerender(
      <AppointmentForm
        branches={branches}
        services={[{ id: "s1", title: "Orthodontics" }]}
      />,
    );
    expect(screen.getByLabelText("Treatment (optional)")).toBeInTheDocument();
  });
});
