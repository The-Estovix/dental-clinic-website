import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { getBranches, getSettings, telHref, whatsappHref } from "@/data";
import { Footer } from "../footer";
import { MobileMenu } from "../mobile-menu";
import { Navbar } from "../navbar";
import { StickyContactBar } from "../sticky-contact-bar";

describe("data helpers", () => {
  it("builds tel and WhatsApp links from formatted numbers", () => {
    expect(telHref("+91 00000 00001")).toBe("tel:+910000000001");
    expect(whatsappHref("+91 00000 00000")).toBe("https://wa.me/910000000000");
  });

  it("returns only published branches", () => {
    const branches = getBranches();
    expect(branches.length).toBeGreaterThan(0);
    expect(branches.every((branch) => branch.isPublished)).toBe(true);
  });
});

describe("Navbar", () => {
  it("shows the clinic name, every section link and the booking button", () => {
    render(<Navbar clinicName="Diligent Dental Studio" />);
    expect(
      screen.getByRole("link", { name: "Diligent Dental Studio" }),
    ).toHaveAttribute("href", "/");
    const main = screen.getByRole("navigation", { name: "Main" });
    for (const label of [
      "Home",
      "About",
      "Treatments",
      "Doctors",
      "Gallery",
      "Contact",
    ]) {
      expect(main).toHaveTextContent(label);
    }
    expect(
      screen.getAllByRole("link", { name: "Book Appointment" })[0],
    ).toHaveAttribute("href", "/book-appointment");
  });
});

describe("MobileMenu", () => {
  it("opens, reports its state, and closes on Escape returning focus", async () => {
    const user = userEvent.setup();
    render(<MobileMenu />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeVisible();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menu" })).toHaveFocus();
  });

  it("closes after choosing a link", async () => {
    const user = userEvent.setup();
    render(<MobileMenu />);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    await user.click(screen.getByRole("link", { name: "About" }));
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});

describe("Footer", () => {
  it("lists every branch with a phone link and flags placeholder content", () => {
    render(<Footer settings={getSettings()} branches={getBranches()} />);
    for (const branch of getBranches()) {
      expect(
        screen.getByRole("heading", { name: branch.name }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: branch.phones[0] }),
      ).toHaveAttribute("href", telHref(branch.phones[0]));
    }
    expect(screen.getByTestId("placeholder-note")).toBeInTheDocument();
  });
});

describe("StickyContactBar", () => {
  it("omits unconfigured contact methods", () => {
    const { rerender } = render(<StickyContactBar phone="tel:+911" />);
    expect(screen.getByRole("link", { name: "Call" })).toBeVisible();
    expect(
      screen.queryByRole("link", { name: "WhatsApp" }),
    ).not.toBeInTheDocument();
    rerender(<StickyContactBar whatsapp="https://wa.me/911" />);
    expect(
      screen.queryByRole("link", { name: "Call" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "WhatsApp" })).toBeVisible();
    rerender(<StickyContactBar />);
    expect(
      screen.queryByRole("region", { name: "Quick contact" }),
    ).not.toBeInTheDocument();
  });
  it("offers call and WhatsApp links", () => {
    render(<StickyContactBar phone="tel:+911" whatsapp="https://wa.me/911" />);
    expect(screen.getByRole("link", { name: "Call" })).toHaveAttribute(
      "href",
      "tel:+911",
    );
    expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
      "href",
      "https://wa.me/911",
    );
  });
});
