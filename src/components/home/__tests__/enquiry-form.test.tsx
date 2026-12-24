import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getBranches } from "@/data";
import { EnquiryForm } from "../enquiry-form";

const submitEnquiry = vi.fn();
vi.mock("@/app/(public)/actions", () => ({
  submitAppointment: vi.fn(),
  submitEnquiry: (...args: unknown[]) => submitEnquiry(...args),
}));

const branches = getBranches();

describe("EnquiryForm", () => {
  it("needs a phone or email and a message", async () => {
    const user = userEvent.setup();
    render(<EnquiryForm branches={branches} whatsappNumber="" email="" />);
    await user.type(screen.getByLabelText("Your name"), "Asha Nair");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(
      screen.getByText("Give a phone number or an email so we can reply"),
    ).toBeInTheDocument();
    expect(screen.getByText("Write a message")).toBeInTheDocument();
    expect(submitEnquiry).not.toHaveBeenCalled();
  });

  it("sends a valid enquiry and confirms it", async () => {
    submitEnquiry.mockResolvedValue({ ok: true, name: "Asha Nair" });
    const user = userEvent.setup();
    render(<EnquiryForm branches={branches} whatsappNumber="" email="" />);
    await user.type(screen.getByLabelText("Your name"), "Asha Nair");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Your message"), "Do you do braces?");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Send message" }));

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Thank you, Asha Nair");
    expect(submitEnquiry).toHaveBeenCalledTimes(1);
  });
  it("keeps the message when the server response cannot be confirmed", async () => {
    submitEnquiry.mockRejectedValueOnce(new Error("Network"));
    const user = userEvent.setup();
    render(<EnquiryForm branches={branches} whatsappNumber="" email="" />);
    await user.type(screen.getByLabelText("Your name"), "Asha Nair");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Your message"), "Do you do braces?");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Please contact the clinic before submitting again",
    );
    expect(screen.getByLabelText("Your message")).toHaveValue(
      "Do you do braces?",
    );
    expect(screen.queryByRole("status")).toBeNull();
  });
});
