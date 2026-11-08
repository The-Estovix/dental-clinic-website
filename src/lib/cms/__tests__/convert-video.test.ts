import { describe, expect, it } from "vitest";
import { fitContain, needsConversion, pickBitrate } from "../convert-video";

const LIMIT = 50 * 1024 * 1024;

describe("needsConversion", () => {
  it("converts vertical and small clips", () => {
    expect(needsConversion({ width: 478, height: 850, size: 4e6 }, LIMIT)).toBe(
      true,
    );
    expect(
      needsConversion({ width: 1000, height: 600, size: 4e6 }, LIMIT),
    ).toBe(true);
  });

  it("converts a wide clip that is over the size limit", () => {
    expect(
      needsConversion({ width: 3840, height: 2160, size: LIMIT + 1 }, LIMIT),
    ).toBe(true);
  });

  it("leaves a good landscape clip alone", () => {
    expect(
      needsConversion({ width: 1920, height: 1080, size: 9e6 }, LIMIT),
    ).toBe(false);
  });
});

describe("pickBitrate", () => {
  it("caps short clips at the maximum", () => {
    expect(pickBitrate(10, LIMIT)).toBe(8_000_000);
  });

  it("lowers the bitrate so a long clip fits the limit", () => {
    const bitrate = pickBitrate(100, LIMIT)!;
    expect(bitrate).toBeLessThan(8_000_000);
    expect((bitrate * 100) / 8).toBeLessThan(LIMIT);
  });

  it("refuses clips that are too long", () => {
    expect(pickBitrate(121, LIMIT)).toBeNull();
  });
});

describe("fitContain", () => {
  const frame = { width: 1920, height: 1080 };

  it("centres a vertical clip with space on both sides", () => {
    const fit = fitContain({ width: 478, height: 850 }, frame);
    expect(fit.height).toBe(1080);
    expect(fit.x).toBeGreaterThan(0);
    expect(fit.y).toBe(0);
    expect(fit.x * 2 + fit.width).toBeCloseTo(1920);
  });

  it("fills the frame for a 16:9 clip", () => {
    expect(fitContain({ width: 1280, height: 720 }, frame)).toEqual({
      x: 0,
      y: 0,
      width: 1920,
      height: 1080,
    });
  });
});
