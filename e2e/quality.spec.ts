import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const widths = [320, 375, 768, 1024, 1440];

for (const width of widths) {
  test(`home page has no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });
}

for (const [name, size] of [
  ["desktop", { width: 1280, height: 900 }],
  ["phone", { width: 375, height: 800 }],
] as const) {
  test(`home page has no automatic accessibility violations on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`),
    ).toEqual([]);
  });
}

for (const path of [
  "/book-appointment",
  "/branches/kottayam",
  "/treatments/general-dentistry",
]) {
  test(`${path} passes mobile accessibility and responsive checks`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`),
    ).toEqual([]);
  });
}

test("booking form and link choices render before hydration, with submission disabled", async ({
  page,
}) => {
  // Inline streaming scripts can reveal server-rendered content, but no client hydration bundle loads.
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  const response = await page.goto(
    "/book-appointment?branch=kottayam&treatment=general-dentistry&reason=Tooth%20Pain",
  );
  expect(response?.status()).toBe(200);
  const form = page.locator("#appointment");
  await expect(form.getByRole("heading", { level: 1 })).toHaveText(
    "Book an appointment",
  );
  await expect(form.getByLabel("Branch").locator("option:checked")).toHaveText(
    "Kottayam",
  );
  await expect(
    form.getByLabel("Treatment (optional)").locator("option:checked"),
  ).toHaveText("General dentistry");
  await expect(form.getByLabel("Message (optional)")).toHaveValue(
    "Reason for visit: Tooth Pain",
  );
  await expect(form.locator("form")).toHaveAttribute("method", "post");
  await expect(
    form.getByRole("button", { name: "Request appointment" }),
  ).toBeDisabled();
});

test("keyboard: the skip link is first and jumps to the main content", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("keyboard: every interactive element shows a focus ring", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el ? getComputedStyle(el).outlineStyle : "none";
    });
    expect(outline).not.toBe("none");
  }
});

test("reduced motion shows sections in place, not sliding", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const section = page.locator("#about");
  await section.scrollIntoViewIfNeeded();
  const transform = await section
    .locator("[data-reveal]")
    .first()
    .evaluate((el) => getComputedStyle(el).transform);
  expect(transform).toBe("none");
});

test("hero scroll motion is opt-in on desktop and disabled for reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const media = page.locator("[data-hero-media-visual]");
  await expect(media).toBeVisible();
  const supportsScroll = await page.evaluate(() =>
    CSS.supports("animation-timeline: scroll()"),
  );
  if (supportsScroll)
    await expect(media).toHaveCSS("animation-name", "hero-media-scroll");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(media).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 375, height: 800 });
  await expect(media).toHaveCSS("animation-name", "none");
});

test("unknown pages show a helpful 404 with a way home", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "Page not found" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
});

test("page has a title, description and language", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Diligent Dental Studio/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /.+/,
  );
});

test("enquiry form cannot submit before hydration", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  const enquiry = page.locator("#enquiry");
  await expect(enquiry.getByLabel("Your name")).toBeVisible();
  await expect(enquiry.locator("form")).toHaveAttribute("method", "post");
  await expect(
    enquiry.getByRole("button", { name: "Send message" }),
  ).toBeDisabled();
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`gallery opening respects motion preference: ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => {
      const animate = HTMLDialogElement.prototype.animate;
      HTMLDialogElement.prototype.animate = function (...args) {
        document.documentElement.dataset.galleryMotion = "played";
        return animate.apply(this, args);
      };
    });
    await page.goto("/");
    await expect(
      page.locator("#enquiry").getByRole("button", { name: "Send message" }),
    ).toBeEnabled();
    const tile = page.getByRole("button", { name: "Open Reception area" });
    await tile.click();
    await expect(
      page.getByRole("dialog", { name: "Gallery viewer" }),
    ).toBeVisible();
    if (reducedMotion === "reduce") {
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-gallery-motion",
        "played",
      );
    } else {
      await expect(page.locator("html")).toHaveAttribute(
        "data-gallery-motion",
        "played",
      );
    }
    await page.keyboard.press("Escape");
    await expect(tile).toBeFocused();
  });
}

test("client navigation animates without animating the initial route", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition?.bind(document);
    if (!start) return;
    document.startViewTransition = (...args) => {
      document.documentElement.dataset.routeMotion = "played";
      return start(...args);
    };
  });
  await page.goto("/");
  await expect(
    page.locator("#enquiry").getByRole("button", { name: "Send message" }),
  ).toBeEnabled();
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-route-motion",
    "played",
  );
  await page.locator('a[href="/book-appointment"]').first().click();
  await expect(page).toHaveURL(/\/book-appointment$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Book an appointment" }),
  ).toBeVisible();
  if (
    await page.evaluate(
      () => typeof document.startViewTransition === "function",
    )
  ) {
    await expect(page.locator("html")).toHaveAttribute(
      "data-route-motion",
      "played",
    );
  }
});
