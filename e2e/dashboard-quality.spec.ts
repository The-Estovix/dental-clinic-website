import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;

test("signed-out dashboard login passes mobile accessibility checks", async ({
  page,
}) => {
  test.skip(!email || !password, "Requires local Supabase");
  await page.setViewportSize({ width: 375, height: 800 });
  const response = await page.goto("/dashboard/login");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "Dashboard sign in" }),
  ).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`),
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
  ).toBe(false);
});

test.describe("dashboard quality", () => {
  test.skip(!email || !password, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");
  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password", { exact: true }).fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  for (const [width, height] of [
    [1280, 900],
    [375, 800],
  ]) {
    test(`dashboard overview passes accessible layout checks at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.reload();
      await expect(
        page.getByRole("heading", { name: "Overview" }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        ),
      ).toBe(false);
      if (width < 768) {
        await page.getByRole("button", { name: "Open menu" }).click();
        await expect(
          page.getByRole("navigation", { name: "Dashboard" }),
        ).toBeVisible();
      }
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`),
      ).toEqual([]);
    });
  }

  test("dashboard overview fits compact mobile and tablet widths", async ({
    page,
  }) => {
    for (const width of [320, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        ),
        `viewport ${width}px`,
      ).toBe(false);
    }
  });

  test("collapsed desktop navigation restores visible labels on mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(
      page.getByRole("button", { name: "Collapse sidebar" }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.setViewportSize({ width: 375, height: 800 });
    await page.getByRole("button", { name: "Open menu" }).click();
    const link = page
      .getByRole("navigation", { name: "Dashboard" })
      .getByRole("link", { name: "Branches" });
    const label = link.getByText("Branches", { exact: true });
    expect(
      await label.evaluate((el) => el.getBoundingClientRect().width),
    ).toBeGreaterThan(1);
    await link.click();
    await expect(page).toHaveURL(/\/dashboard\/branches$/);
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  });

  test("mobile menu closes on Escape and restores focus", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Dashboard" })
      .getByRole("link", { name: "Branches" })
      .focus();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
    await expect(
      page.getByRole("navigation", { name: "Dashboard" }),
    ).not.toBeVisible();
  });

  test("dashboard keyboard navigation starts with a skip link", async ({
    page,
  }) => {
    await page.reload();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});
