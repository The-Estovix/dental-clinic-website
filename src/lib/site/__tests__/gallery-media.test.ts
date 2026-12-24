import { afterEach, describe, expect, it, vi } from "vitest";
import { galleryImageUnoptimized, galleryMediaUrl } from "../gallery-media";

afterEach(() => vi.unstubAllEnvs());

describe("gallery media URLs", () => {
  it("allows an uploaded local storage video and keeps local storage images optimized", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    const base = "http://127.0.0.1:54321/storage/v1/object/public/";
    expect(galleryMediaUrl(base + "videos/tour.mp4")).toBe(
      base + "videos/tour.mp4",
    );
    expect(galleryImageUnoptimized(base + "images/photo.jpg")).toBe(false);
    expect(
      galleryMediaUrl(
        "http://evil.test/storage/v1/object/public/videos/tour.mp4",
      ),
    ).toBeNull();
  });

  it("does not proxy arbitrary hosted images via the optimizer", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.example.test");
    expect(
      galleryImageUnoptimized("https://photos.example.test/gallery.jpg"),
    ).toBe(true);
    expect(
      galleryImageUnoptimized(
        "https://project.example.test/storage/v1/object/public/images/gallery.jpg",
      ),
    ).toBe(false);
    expect(
      galleryImageUnoptimized("https://project.example.test/other.jpg"),
    ).toBe(true);
  });

  it.each([
    null,
    "javascript:alert(1)",
    "http://images.example.test/photo.jpg",
    "https://user:password@example.test/file",
    "not a url",
  ])("rejects malformed or insecure legacy links: %s", (value) => {
    expect(galleryMediaUrl(value)).toBeNull();
  });
});
