import { describe, expect, it } from "vitest";
import { isEmbedHost, parseVideoEmbed } from "../video-embed";

describe("parseVideoEmbed", () => {
  it.each([
    "https://youtube.com/shorts/ZLSa_5_jL0E?si=cJiynx3GErJTtQus",
    "https://www.youtube.com/watch?v=ZLSa_5_jL0E&t=3",
    "https://youtu.be/ZLSa_5_jL0E?si=x",
    "https://m.youtube.com/embed/ZLSa_5_jL0E",
  ])("reads the YouTube id from %s", (link) => {
    expect(parseVideoEmbed(link)).toEqual({
      kind: "youtube",
      id: "ZLSa_5_jL0E",
    });
  });

  it.each([
    ["https://www.instagram.com/reel/Cabc_123/?igsh=1", "reel/Cabc_123"],
    ["https://www.instagram.com/someone/reel/Cabc_123/", "reel/Cabc_123"],
    ["https://instagram.com/p/Cabc_123", "p/Cabc_123"],
  ])("builds the Instagram embed for %s", (link, path) => {
    expect(parseVideoEmbed(link)).toEqual({
      kind: "instagram",
      src: `https://www.instagram.com/${path}/embed`,
    });
  });

  it.each([
    "https://example.com/hero.mp4",
    "https://www.youtube.com/@clinic",
    "https://www.youtube.com/watch?v=short",
    "https://www.instagram.com/clinic/",
    "http://youtu.be/ZLSa_5_jL0E",
    "not a url",
  ])("returns null for %s", (link) => {
    expect(parseVideoEmbed(link)).toBeNull();
  });

  it("knows which hosts are embeddable", () => {
    expect(isEmbedHost("www.youtube.com")).toBe(true);
    expect(isEmbedHost("youtu.be")).toBe(true);
    expect(isEmbedHost("instagram.com")).toBe(true);
    expect(isEmbedHost("example.com")).toBe(false);
  });
});
