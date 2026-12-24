import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { getBranches, getMedia, getTestimonials } from "@/data";
import type { MediaItem, Testimonial } from "@/data/types";
import { AppointmentForm } from "../appointment-form";
import { Gallery } from "../gallery";
import { Testimonials } from "../testimonials";

const submitAppointment = vi.fn();
vi.mock("@/app/(public)/actions", () => ({
  submitAppointment: (...args: unknown[]) => submitAppointment(...args),
  submitEnquiry: vi.fn(),
}));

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

  const testVideo: MediaItem = {
    ...items[0],
    type: "video",
    id: "test-video",
    caption: "Clinic tour",
    url: "https://example.test/tour.mp4",
  };

  it("does not load gallery video media until opened, offers native playback, and removes the player when closed", async () => {
    const { container } = render(<Gallery items={[testVideo]} />);
    expect(container.querySelector("video, iframe, img")).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: "Open Clinic tour" }),
    );
    const video = screen.getByLabelText("Clinic tour");
    expect(video.tagName).toBe("VIDEO");
    expect(video).toHaveAttribute("src", testVideo.url);
    expect(video).toHaveAttribute("controls");
    expect(video).not.toHaveAttribute("autoplay");
    expect(
      screen.getByRole("link", { name: "Open video source" }),
    ).toHaveAttribute("href", testVideo.url);
    fireEvent.error(video);
    expect(screen.getByRole("status")).toHaveTextContent(
      "This video could not be played here",
    );
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(container.querySelector("video, iframe")).toBeNull();
  });

  it.each([
    [
      "https://youtu.be/abcdefghijk",
      "https://www.youtube-nocookie.com/embed/abcdefghijk",
    ],
    [
      "https://www.instagram.com/reel/testCode123/",
      "https://www.instagram.com/reel/testCode123/embed",
    ],
  ])(
    "uses an approved embed for hosted provider links",
    async (url, expected) => {
      const { container } = render(<Gallery items={[{ ...testVideo, url }]} />);
      expect(container.querySelector("iframe")).toBeNull();
      await userEvent.click(
        screen.getByRole("button", { name: "Open Clinic tour" }),
      );
      expect(screen.getByTitle("Clinic tour")).toHaveAttribute("src", expected);
      await userEvent.click(screen.getByRole("button", { name: "Close" }));
      expect(container.querySelector("iframe")).toBeNull();
    },
  );

  it("renders hosted images directly, without passing them through the Next image optimizer", async () => {
    const hostedImage = {
      ...items[0],
      url: "https://images.example.test/photo.png",
    };
    render(<Gallery items={[hostedImage]} />);
    expect(
      screen.getByRole("img", { name: hostedImage.caption }),
    ).toHaveAttribute("src", hostedImage.url);
    await userEvent.click(
      screen.getByRole("button", { name: `Open ${hostedImage.caption}` }),
    );
    expect(
      screen
        .getAllByRole("img", { name: hostedImage.caption })
        .every((image) => image.getAttribute("src") === hostedImage.url),
    ).toBe(true);
  });

  it("provides a useful accessible name for media without a caption", () => {
    render(
      <Gallery items={[{ ...testVideo, caption: "", category: "Clinic" }]} />,
    );
    expect(
      screen.getByRole("button", { name: "Open Clinic video" }),
    ).toBeInTheDocument();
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

describe("Branch-specific appointment treatments", () => {
  it("clears an unavailable treatment when the branch changes", async () => {
    const user = userEvent.setup();
    const [a, b] = getBranches();
    const first = { id: "s1", title: "Service one" };
    const second = { id: "s2", title: "Service two" };
    render(
      <AppointmentForm
        branches={[a, b]}
        services={[first, second]}
        servicesByBranch={{ [a.id]: [first], [b.id]: [second] }}
        initialBranchId={a.id}
        initialServiceId={first.id}
      />,
    );
    const treatment = screen.getByLabelText("Treatment (optional)");
    expect(treatment).toHaveValue(first.id);
    await user.selectOptions(screen.getByLabelText("Branch"), b.id);
    expect(treatment).toHaveValue("");
    expect(
      screen.queryByRole("option", { name: first.title }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: second.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/previously selected treatment is not offered/),
    ).toBeVisible();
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

  const fillValid = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(screen.getByLabelText("Full name"), "Asha Nair");
    await user.type(screen.getByLabelText("Phone"), "9876543210");
    await user.selectOptions(screen.getByLabelText("Branch"), branches[0].id);
  };
  const submit = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole("button", { name: "Request appointment" }));

  it("shows a success state once the request is saved", async () => {
    submitAppointment.mockResolvedValue({ ok: true, name: "Asha Nair" });
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    await fillValid(user);
    await user.click(screen.getByRole("checkbox"));
    await submit(user);

    const status = await screen.findByRole("status");
    expect(submitAppointment).toHaveBeenCalledTimes(1);
    expect(status).toHaveTextContent("Thank you, Asha Nair");
    expect(status).toHaveTextContent("received your request");
    expect(status).toHaveFocus();

    await user.click(
      screen.getByRole("button", { name: "Fill in another request" }),
    );
    expect(screen.getByLabelText("Full name")).toHaveValue("");
  });

  it("asks for consent before sending anything", async () => {
    submitAppointment.mockClear();
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    await fillValid(user);
    await submit(user);
    expect(
      screen.getByText("Please tick the box to continue"),
    ).toBeInTheDocument();
    expect(submitAppointment).not.toHaveBeenCalled();
  });

  it("shows the server's error when saving fails", async () => {
    submitAppointment.mockResolvedValue({
      ok: false,
      error:
        "We could not send your request right now. Please call us instead.",
    });
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    await fillValid(user);
    await user.click(screen.getByRole("checkbox"));
    await submit(user);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Please call us instead.",
    );
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("preserves the request and reports an ambiguous transport failure", async () => {
    submitAppointment.mockRejectedValueOnce(new Error("Network"));
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    await fillValid(user);
    await user.click(screen.getByRole("checkbox"));
    await submit(user);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Please contact the clinic before submitting again",
    );
    expect(screen.getByLabelText("Full name")).toHaveValue("Asha Nair");
    expect(screen.queryByRole("status")).toBeNull();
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

  it("shows the chosen branch's address and hours beside the form", async () => {
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    expect(
      screen.getByText("Choose a branch to see its address and opening hours."),
    ).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Branch"), branches[0].id);
    expect(screen.getByText(branches[0].address)).toBeInTheDocument();
  });

  it("starts with the branch, treatment and reason from the link", () => {
    render(
      <AppointmentForm
        branches={branches}
        initialBranchId={branches[0].id}
        initialServiceId="s2"
        initialReason="Tooth Pain"
        services={[
          { id: "s1", title: "Orthodontics", slug: "orthodontics" },
          { id: "s2", title: "Implants", slug: "implants" },
        ]}
      />,
    );
    expect(screen.getByLabelText("Branch")).toHaveValue(branches[0].id);
    expect(screen.getByLabelText("Treatment (optional)")).toHaveValue("s2");
    expect(screen.getByLabelText("Message (optional)")).toHaveValue(
      "Reason for visit: Tooth Pain",
    );
  });

  it("summarises the request in the success message", async () => {
    submitAppointment.mockResolvedValue({ ok: true, name: "Asha Nair" });
    const user = userEvent.setup();
    render(<AppointmentForm branches={branches} />);
    await fillValid(user);
    await user.click(screen.getByRole("checkbox"));
    await submit(user);
    expect(await screen.findByRole("status")).toHaveTextContent(
      branches[0].name,
    );
  });
});
