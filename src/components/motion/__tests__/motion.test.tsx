import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CountUp } from "../count-up";
import { MotionProvider } from "../motion-provider";
import { PageTransition } from "../page-transition";
import { Reveal } from "../reveal";
import { Stagger, StaggerItem } from "../stagger";

describe("motion primitives", () => {
  it("Reveal renders its children", () => {
    render(
      <MotionProvider>
        <Reveal>
          <p>Hello</p>
        </Reveal>
      </MotionProvider>,
    );
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("Stagger keeps list semantics", () => {
    render(
      <MotionProvider>
        <Stagger>
          <StaggerItem>One</StaggerItem>
          <StaggerItem>Two</StaggerItem>
        </Stagger>
      </MotionProvider>,
    );
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("CountUp renders the real value before it ever animates", () => {
    render(<CountUp value="2,500+" />);
    expect(screen.getByText("2,500+")).toBeInTheDocument();
  });

  it("CountUp leaves values without digits alone", () => {
    render(<CountUp value="Since forever" />);
    expect(screen.getByText("Since forever")).toBeInTheDocument();
  });

  it("PageTransition renders its children", () => {
    render(
      <PageTransition>
        <p>Page</p>
      </PageTransition>,
    );
    expect(screen.getByText("Page")).toBeInTheDocument();
  });
});
