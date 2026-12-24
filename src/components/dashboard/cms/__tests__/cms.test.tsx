import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const reorderRows = vi.fn();
const deleteRow = vi.fn();
const setVisibility = vi.fn();
vi.mock("@/app/dashboard/(shell)/actions", () => ({
  reorderRows: (...a: unknown[]) => reorderRows(...a),
  deleteRow: (...a: unknown[]) => deleteRow(...a),
  setVisibility: (...a: unknown[]) => setVisibility(...a),
}));

import { MediaField } from "../media-field";
import { DeleteButton, VisibilityToggle } from "../row-actions";
import { moveItem, SortableList } from "../sortable-list";

beforeEach(() => {
  vi.clearAllMocks();
  reorderRows.mockResolvedValue({ ok: true });
  deleteRow.mockResolvedValue({ ok: true });
  setVisibility.mockResolvedValue({ ok: true });
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement,
  ) {
    this.setAttribute("open", "");
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  });
});

describe("moveItem", () => {
  it("moves within bounds and ignores moves outside", () => {
    const list = ["a", "b", "c"];
    expect(moveItem(list, 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveItem(list, 2, 0)).toEqual(["c", "a", "b"]);
    expect(moveItem(list, 0, -1)).toBe(list);
    expect(moveItem(list, 2, 3)).toBe(list);
    expect(moveItem(list, -1, 1)).toBe(list);
    expect(moveItem(list, 3, 0)).toBe(list);
  });
});

const items = ["a", "b", "c"].map((id) => ({
  id: `id-${id}`,
  label: id.toUpperCase(),
  content: <span>Row {id}</span>,
}));

describe("SortableList", () => {
  it("announces saving and confirms persistence before allowing another reorder", async () => {
    let resolve!: (value: { ok: boolean }) => void;
    reorderRows.mockImplementationOnce(
      () =>
        new Promise((r) => {
          resolve = r;
        }),
    );
    render(<SortableList table="services" items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "Move A down" }));
    expect(screen.getByRole("status")).toHaveTextContent("Saving order");
    expect(screen.getByRole("button", { name: "Move B down" })).toBeDisabled();
    expect(
      screen
        .getAllByRole("listitem")
        .every((row) => row.getAttribute("draggable") === "false"),
    ).toBe(true);
    resolve({ ok: true });
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Order saved."),
    );
    expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "false");
  });

  it("rolls back and reports a rejected reorder request", async () => {
    reorderRows.mockRejectedValueOnce(new Error("Unavailable"));
    render(<SortableList table="services" items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "Move A down" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Could not save the new order.",
      ),
    );
    expect(
      screen
        .getAllByRole("listitem")
        .map((row) => row.querySelector("span")?.textContent),
    ).toEqual(["Row a", "Row b", "Row c"]);
  });

  it("reorders with the move buttons and saves the new order", async () => {
    render(<SortableList table="services" items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "Move A down" }));
    expect(reorderRows).toHaveBeenCalledWith("services", [
      "id-b",
      "id-a",
      "id-c",
    ]);
    const rows = screen.getAllByText(/^Row /).map((n) => n.textContent);
    expect(rows).toEqual(["Row b", "Row a", "Row c"]);
  });

  it("disables moves past either end", () => {
    render(<SortableList table="services" items={items} />);
    expect(screen.getByRole("button", { name: "Move A up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move C down" })).toBeDisabled();
  });

  it("ignores an unrelated external drop", () => {
    render(<SortableList table="services" items={items} />);
    fireEvent.drop(screen.getAllByRole("listitem")[1]);
    expect(reorderRows).not.toHaveBeenCalled();
  });

  it("reorders by drag and drop", () => {
    render(<SortableList table="services" items={items} />);
    const rows = screen.getAllByRole("listitem");
    fireEvent.dragStart(rows[0]);
    fireEvent.drop(rows[2]);
    expect(reorderRows).toHaveBeenCalledWith("services", [
      "id-b",
      "id-c",
      "id-a",
    ]);
  });

  it("puts the order back and shows an error when saving fails", async () => {
    reorderRows.mockResolvedValue({ ok: false, error: "Could not save." });
    render(<SortableList table="services" items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "Move A down" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save.",
    );
    const rows = screen.getAllByText(/^Row /).map((n) => n.textContent);
    expect(rows).toEqual(["Row a", "Row b", "Row c"]);
  });
});

describe("VisibilityToggle", () => {
  it("flips the state and names the item", async () => {
    render(
      <VisibilityToggle
        table="branches"
        id="x"
        visible={false}
        title="Kochi"
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Publish Kochi" }),
    );
    expect(setVisibility).toHaveBeenCalledWith("branches", "x", true);
  });

  it("reports an unconfirmed visibility update and enables retry", async () => {
    setVisibility.mockRejectedValueOnce(new Error("Network"));
    render(<VisibilityToggle table="branches" id="x" visible title="Kochi" />);
    const button = screen.getByRole("button", { name: "Hide Kochi" });
    await userEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not confirm the update",
    );
    await waitFor(() => expect(button).toBeEnabled());
  });

  it("shows the error when the update fails", async () => {
    setVisibility.mockResolvedValue({ ok: false, error: "Nope" });
    render(<VisibilityToggle table="branches" id="x" visible title="Kochi" />);
    await userEvent.click(screen.getByRole("button", { name: "Hide Kochi" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nope");
  });
});

describe("DeleteButton", () => {
  it("asks first and deletes only after confirming", async () => {
    render(<DeleteButton table="doctors" id="d1" title="Dr Rao" />);
    await userEvent.click(
      screen.getByRole("button", { name: "Delete Dr Rao" }),
    );
    expect(deleteRow).not.toHaveBeenCalled();
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: "Confirm delete", hidden: true }),
    );
    await waitFor(() =>
      expect(deleteRow).toHaveBeenCalledWith("doctors", "d1"),
    );
  });

  it("leaves the confirmation dialog open when deletion cannot be confirmed", async () => {
    deleteRow.mockRejectedValueOnce(new Error("Network"));
    render(<DeleteButton table="doctors" id="d1" title="Dr Rao" />);
    await userEvent.click(
      screen.getByRole("button", { name: "Delete Dr Rao" }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Confirm delete", hidden: true }),
    );
    expect(
      await screen.findByRole("alert", { hidden: true }),
    ).toHaveTextContent("Could not confirm the deletion");
    expect(HTMLDialogElement.prototype.close).not.toHaveBeenCalled();
  });

  it("cancelling deletes nothing", async () => {
    render(<DeleteButton table="doctors" id="d1" title="Dr Rao" />);
    await userEvent.click(
      screen.getByRole("button", { name: "Delete Dr Rao" }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Cancel", hidden: true }),
    );
    expect(deleteRow).not.toHaveBeenCalled();
  });
});

describe("MediaField", () => {
  it("states the rules and rejects an oversize file in the browser", async () => {
    render(<MediaField name="photo" label="Photo" kind="image" />);
    expect(
      screen.getByText("JPEG, PNG or WebP, up to 5 MB."),
    ).toBeInTheDocument();
    const input = screen.getByLabelText("Photo", { selector: "input" });
    const big = new File(["x"], "big.jpg", { type: "image/jpeg" });
    Object.defineProperty(big, "size", { value: 6 * 1024 * 1024 });
    fireEvent.change(input, { target: { files: [big] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/too large/);
  });

  it("offers remove for a current file and a link box only when allowed", () => {
    const { rerender } = render(
      <MediaField
        name="photo"
        label="Photo"
        kind="image"
        currentUrl="https://x/a.jpg"
      />,
    );
    expect(screen.getByLabelText("Remove current image")).toBeInTheDocument();
    expect(screen.queryByLabelText(/paste a link/i)).toBeNull();
    rerender(<MediaField name="v" label="Video" kind="video" allowLink />);
    expect(
      screen.getByLabelText(/paste a link to a hosted video/i),
    ).toBeInTheDocument();
  });
});
