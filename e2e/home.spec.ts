import { expect, test } from "@playwright/test";

test("home page loads", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Gentle, specialist dental care.",
    }),
  ).toBeVisible();
  await expect(page.locator("#about")).toBeVisible();
});

test("design system preview loads and is not indexed", async ({ page }) => {
  await page.goto("/design-system");
  await expect(
    page.getByRole("heading", { level: 1, name: "Design system" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("preview page has no horizontal scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/design-system");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test("desktop navbar shows section links and booking button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "Treatments" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Book Appointment" }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Quick contact" }),
  ).toBeHidden();
});

test("phone: menu opens by keyboard, sticky bar shows, no sideways scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "WhatsApp" })).toBeVisible();

  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("navigation", { name: "Mobile" })).toBeHidden();
  await expect(toggle).toBeFocused();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test("footer lists both branches and flags placeholder content", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("heading", { name: "Kottayam" })).toBeVisible();
  await expect(footer.getByRole("heading", { name: "Kochi" })).toBeVisible();
  await expect(footer.getByText(/Placeholder content/)).toBeVisible();
});
