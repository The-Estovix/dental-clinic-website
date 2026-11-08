import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getSettings } from "@/data";
import { About } from "../about";
import { Hero } from "../hero";
import { HeroMedia } from "../hero-media";
import { Highlights } from "../highlights";

function mockBrowser({ reduceMotion = false, saveData = false }) {
  vi.stubGlobal(
    "matchMedia",
    (query: string) =>
      ({
        matches: query.includes("prefers-reduced-motion") ? reduceMotion : true,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
  Object.defineProperty(navigator, "connection", {
    value: { saveData },
    configurable: true,
  });
}

const media = {
  videoUrls: ["/big.mp4"],
  posterUrl: null,
  posterAlt: "Clinic",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Hero", () => {
  it("shows heading, description and both buttons with their links", () => {
    const { hero } = getSettings();
    render(<Hero hero={hero} />);
    expect(
      screen.getByRole("heading", { level: 1, name: hero.heading }),
    ).toBeInTheDocument();
    expect(screen.getByText(hero.description)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: hero.primaryCta.label }),
    ).toHaveAttribute("href", hero.primaryCta.href);
    expect(
      screen.getByRole("link", { name: hero.secondaryCta.label }),
    ).toHaveAttribute("href", hero.secondaryCta.href);
  });
});

describe("HeroMedia", () => {
  it("marks the arch as a placeholder when no media is supplied", () => {
    mockBrowser({});
    render(<HeroMedia videoUrls={[]} posterUrl={null} posterAlt="" />);
    expect(screen.getByTestId("hero-placeholder")).toBeInTheDocument();
    expect(document.querySelector("video")).toBeNull();
  });

  it("plays the video", () => {
    mockBrowser({});
    render(<HeroMedia {...media} />);
    expect(document.querySelector("video")).toHaveAttribute("src", "/big.mp4");
  });

  it("plays several videos in turn and starts over after the last", () => {
    mockBrowser({});
    render(<HeroMedia {...media} videoUrls={["/a.mp4", "/b.mp4"]} />);
    const video = () => document.querySelector("video")!;
    expect(video()).toHaveAttribute("src", "/a.mp4");
    expect(video().loop).toBe(false);
    act(() => {
      fireEvent.ended(video());
    });
    expect(video()).toHaveAttribute("src", "/b.mp4");
    act(() => {
      fireEvent.ended(video());
    });
    expect(video()).toHaveAttribute("src", "/a.mp4");
  });

  it("loops a single video", () => {
    mockBrowser({});
    render(<HeroMedia {...media} />);
    expect(document.querySelector("video")!.loop).toBe(true);
  });

  it("shows no video under reduced motion or data saver", () => {
    mockBrowser({ reduceMotion: true });
    const first = render(<HeroMedia {...media} />);
    expect(document.querySelector("video")).toBeNull();
    first.unmount();

    mockBrowser({ saveData: true });
    render(<HeroMedia {...media} />);
    expect(document.querySelector("video")).toBeNull();
  });
});

describe("Highlights", () => {
  it("renders nothing when there are no verified facts", () => {
    const { container } = render(<Highlights highlights={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("lists each fact with its value", () => {
    render(<Highlights highlights={[{ value: "10", label: "Years" }]} />);
    expect(screen.getByLabelText("Highlights")).toHaveTextContent("10");
    expect(screen.getByText("Years")).toBeInTheDocument();
  });
});

describe("About", () => {
  it("shows the heading and every paragraph under the about anchor", () => {
    const { about } = getSettings();
    const { container } = render(<About about={about} />);
    expect(container.querySelector("#about")).not.toBeNull();
    expect(
      screen.getByRole("heading", { level: 2, name: about.heading }),
    ).toBeInTheDocument();
    for (const text of about.paragraphs) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });
});
