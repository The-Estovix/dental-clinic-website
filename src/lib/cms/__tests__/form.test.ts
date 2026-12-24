// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  checked,
  httpsUrl,
  ids,
  linkTarget,
  lines,
  slugify,
  text,
} from "../form";

describe("slugify", () => {
  it("makes clean URL slugs", () => {
    expect(slugify("  Root Canal & Crowns! ")).toBe("root-canal-crowns");
    expect(slugify("Café Kottayam")).toBe("cafe-kottayam");
    expect(slugify("---")).toBe("");
  });
});

describe("httpsUrl", () => {
  const schema = httpsUrl("Link");
  it.each(["", "https://example.com/a"])("accepts %j", (v) => {
    expect(schema.safeParse(v).success).toBe(true);
  });
  it.each([
    "http://example.com",
    "javascript:alert(1)",
    "data:text/html,x",
    "nope",
    "https://user:password@example.com",
    "https://",
    "https:example.com",
    "https://exa\tmple.com",
  ])("rejects %j", (v) => {
    expect(schema.safeParse(v).success).toBe(false);
  });
});

describe("linkTarget", () => {
  it.each([
    "",
    "/contact",
    "#branches",
    "https://a.co",
    "tel:+91 98765-43210",
    "mailto:a@b.co",
  ])("accepts %j", (v) => {
    expect(linkTarget.safeParse(v).success).toBe(true);
  });
  it.each([
    "javascript:alert(1)",
    "//evil.com",
    "/\\evil.com",
    "/\tevil.com",
    "https://",
    "https:example.com",
    "https://user:pass@example.com",
    "http://a.co",
    "contact",
    "data:x",
  ])("rejects %j", (v) => {
    expect(linkTarget.safeParse(v).success).toBe(false);
  });
});

describe("form readers", () => {
  const fd = new FormData();
  fd.set("a", "  hi ");
  fd.set("list", " one \n\n two\r\n");
  fd.set("on", "on");
  fd.append("id", "x");
  fd.append("id", "");
  fd.append("id", "y");

  it("reads trimmed text, lines, checkboxes and id lists", () => {
    expect(text(fd, "a")).toBe("hi");
    expect(text(fd, "missing")).toBe("");
    expect(lines(fd, "list")).toEqual(["one", "two"]);
    expect(checked(fd, "on")).toBe(true);
    expect(checked(fd, "a")).toBe(false);
    expect(ids(fd, "id")).toEqual(["x", "y"]);
  });
});
