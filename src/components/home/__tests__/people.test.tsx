import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  getBranches,
  getDoctors,
  getServices,
  getServicesForBranch,
} from "@/data";
import { BranchPhotos } from "../branch-photos";
import { BranchesSection } from "../branches-section";
import { Doctors } from "../doctors";
import { Treatments } from "../treatments";

describe("placeholder data", () => {
  it("only returns published doctors, not staff, with their branches", () => {
    const doctors = getDoctors();
    expect(doctors.length).toBeGreaterThan(0);
    expect(doctors.every((doctor) => doctor.type === "doctor")).toBe(true);
    expect(doctors.every((doctor) => doctor.branchIds.length > 0)).toBe(true);
  });

  it("returns a different service list per branch", () => {
    const [first, second] = getBranches();
    expect(getServicesForBranch(first.id).length).not.toBe(
      getServicesForBranch(second.id).length,
    );
  });
});

describe("Treatments", () => {
  it("shows a card for every service under the treatments anchor", () => {
    const services = getServices();
    const { container } = render(<Treatments services={services} />);
    expect(container.querySelector("#treatments")).not.toBeNull();
    for (const service of services) {
      expect(
        screen.getByRole("heading", { level: 3, name: service.title }),
      ).toBeInTheDocument();
    }
  });

  it("renders nothing when there are no services", () => {
    const { container } = render(<Treatments services={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("BranchesSection", () => {
  it("lists each branch with the treatments it offers", () => {
    const branches = getBranches();
    const servicesByBranch = Object.fromEntries(
      branches.map((branch) => [branch.id, getServicesForBranch(branch.id)]),
    );
    render(
      <BranchesSection
        branches={branches}
        servicesByBranch={servicesByBranch}
      />,
    );
    const items = screen
      .getAllByRole("listitem")
      .filter((li) => within(li).queryByRole("heading", { level: 3 }));
    expect(items).toHaveLength(branches.length);
    expect(
      screen.getAllByRole("link", { name: "Get directions" }),
    ).toHaveLength(branches.length);
  });

  it("uses only the first uploaded photo as the branch card image", () => {
    const branch = {
      ...getBranches()[0],
      photoUrls: ["/clinic-one.png", "/clinic-two.png"],
    };
    render(<BranchesSection branches={[branch]} servicesByBranch={{}} />);
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(
      screen.getByRole("img", { name: `${branch.name} clinic` }),
    ).toHaveAttribute("src", expect.stringContaining("clinic-one.png"));
  });

  it("does not render an empty map link", () => {
    render(
      <BranchesSection
        branches={[{ ...getBranches()[0], mapUrl: "" }]}
        servicesByBranch={{}}
      />,
    );
    expect(
      screen.queryByRole("link", { name: "Get directions" }),
    ).not.toBeInTheDocument();
  });

  it("renders nothing when there are no branches", () => {
    const { container } = render(
      <BranchesSection branches={[]} servicesByBranch={{}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe("BranchPhotos", () => {
  it("hides the section when the branch has no photos", () => {
    const { container } = render(<BranchPhotos branch={getBranches()[0]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows all uploaded branch photos in order with branch-specific alt text", () => {
    const branch = {
      ...getBranches()[0],
      photoUrls: ["/clinic-one.png", "/clinic-two.png"],
    };
    render(<BranchPhotos branch={branch} />);
    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute("alt", `${branch.name} clinic photo 1`);
    expect(images[0]).toHaveAttribute(
      "src",
      expect.stringContaining("clinic-one.png"),
    );
    expect(images[1]).toHaveAttribute(
      "src",
      expect.stringContaining("clinic-two.png"),
    );
  });
});

describe("Doctors", () => {
  const branches = getBranches();
  const doctors = getDoctors();

  it("shows every doctor by default and marks All branches as pressed", () => {
    render(<Doctors doctors={doctors} branches={branches} />);
    expect(
      screen.getByRole("button", { name: "All branches" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(
      doctors.length,
    );
  });

  it("filters to the doctors of the chosen branch", async () => {
    const user = userEvent.setup();
    render(<Doctors doctors={doctors} branches={branches} />);
    const target = branches[1];
    await user.click(screen.getByRole("button", { name: target.name }));

    const expected = doctors.filter((d) => d.branchIds.includes(target.id));
    expect(screen.getByRole("button", { name: target.name })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(
      expected.length,
    );
  });

  it("shows an empty message when a branch has no doctors", async () => {
    const user = userEvent.setup();
    const onlyFirst = doctors.map((doctor) => ({
      ...doctor,
      branchIds: [branches[0].id],
    }));
    render(<Doctors doctors={onlyFirst} branches={branches} />);
    await user.click(screen.getByRole("button", { name: branches[1].name }));
    expect(
      screen.getByText("No doctors are listed for this branch yet."),
    ).toBeInTheDocument();
  });

  it("renders nothing when there are no doctors", () => {
    const { container } = render(<Doctors doctors={[]} branches={branches} />);
    expect(container).toBeEmptyDOMElement();
  });
});
