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

test("doctors filter narrows the list by branch, by keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const doctors = page.locator("#doctors");
  const all = await doctors.getByRole("heading", { level: 3 }).count();
  expect(all).toBeGreaterThan(1);

  const kochi = doctors.getByRole("button", { name: "Kochi" });
  await kochi.focus();
  await page.keyboard.press("Enter");
  await expect(kochi).toHaveAttribute("aria-pressed", "true");
  const filtered = await doctors.getByRole("heading", { level: 3 }).count();
  expect(filtered).toBeLessThan(all);
});

test("treatments, branches and doctors sections are reachable from the nav", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Treatments" })
    .click();
  await expect(page).toHaveURL(/#treatments$/);
  await expect(page.locator("#treatments")).toBeInViewport();
  await expect(page.locator("#branches")).toBeAttached();
});

test("phone: new sections cause no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test("gallery lightbox opens, steps with arrow keys and closes with Escape", async ({
  page,
}) => {
  await page.goto("/");
  const tile = page.getByRole("button", { name: "Open Reception area" });
  await tile.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Gallery viewer" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("1 of 6");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("2 of 6");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("testimonials section is hidden while there are none", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#testimonials")).toHaveCount(0);
});

test("appointment form shows errors, including the consent tick", async ({
  page,
}) => {
  await page.goto("/");
  const form = page.locator("#appointment");
  await form.getByRole("button", { name: "Request appointment" }).click();
  await expect(form.getByText("Enter your full name")).toBeVisible();
  await expect(form.getByLabel("Full name")).toBeFocused();

  await form.getByLabel("Full name").fill("Asha Nair");
  await form.getByLabel("Phone").fill("9876543210");
  await expect(form.getByLabel("Treatment (optional)")).toBeVisible();
  await form.getByLabel("Branch").selectOption({ label: "Kochi" });
  await form.getByRole("button", { name: "Request appointment" }).click();
  await expect(form.getByText("Please tick the box to continue")).toBeVisible();
});

test("enquiry form needs a phone or email and a message", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("#enquiry");
  await form.getByLabel("Your name").fill("Asha Nair");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(
    form.getByText("Give a phone number or an email so we can reply"),
  ).toBeVisible();
  await expect(form.getByText("Write a message")).toBeVisible();
});
