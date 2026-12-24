import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const updateAppointment = vi.fn();
const updateEnquiry = vi.fn();
vi.mock("@/app/dashboard/(shell)/appointments/actions", () => ({
  updateAppointment: (...args: unknown[]) => updateAppointment(...args),
}));
vi.mock("@/app/dashboard/(shell)/enquiries/actions", () => ({
  updateEnquiry: (...args: unknown[]) => updateEnquiry(...args),
}));

import { AppointmentForm } from "../appointment-form";
import { EnquiryStatusForm } from "../enquiry-form";

// React resets an uncontrolled form after an action. Without a remount the status dropdown went back
// to the old value while the database held the new one, and a later notes-only save undid the change.
describe("status forms keep the saved status after saving", () => {
  it("appointment form", async () => {
    updateAppointment.mockImplementation(async (_prev, formData: FormData) => ({
      ok: true,
      message: "Saved.",
      values: {
        status: String(formData.get("status")),
        internalNotes: String(formData.get("internalNotes")),
      },
    }));
    const user = userEvent.setup();
    render(<AppointmentForm id="1" status="new" internalNotes="" />);
    const select = screen.getByLabelText("Status");
    await user.selectOptions(select, "completed");
    await user.type(screen.getByLabelText("Internal notes"), "Called patient");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Saved.");
    await waitFor(() =>
      expect(screen.getByLabelText("Status")).toHaveValue("completed"),
    );
    expect(screen.getByLabelText("Internal notes")).toHaveValue(
      "Called patient",
    );
    await user.selectOptions(screen.getByLabelText("Status"), "confirmed");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() =>
      expect(screen.getByLabelText("Status")).toHaveValue("confirmed"),
    );
    expect(screen.getByLabelText("Internal notes")).toHaveValue(
      "Called patient",
    );
    expect(updateAppointment.mock.lastCall?.[1].get("internalNotes")).toBe(
      "Called patient",
    );
  });

  it("enquiry form", async () => {
    updateEnquiry.mockImplementation(async (_prev, formData: FormData) => ({
      ok: true,
      message: "Saved.",
      values: { status: String(formData.get("status")) },
    }));
    const user = userEvent.setup();
    render(<EnquiryStatusForm id="1" status="new" />);
    await user.selectOptions(screen.getByLabelText("Status"), "closed");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Saved.");
    await waitFor(() =>
      expect(screen.getByLabelText("Status")).toHaveValue("closed"),
    );
  });
});
