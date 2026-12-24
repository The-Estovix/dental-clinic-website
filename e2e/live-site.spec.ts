import { expect, test } from "@playwright/test";

// Phase 5: what the owner does in the dashboard shows on the public site, and hidden items stay hidden.
// Needs the local Supabase stack with the seed applied and an admin account (see dashboard-cms.spec.ts).
// Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run them; without both they skip.
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;

test.describe("live site", () => {
  test.skip(!email || !password, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");

  const run = Date.now().toString(36);

  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password", { exact: true }).fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("a treatment appears when published, disappears when hidden, and has its own page", async ({
    page,
  }) => {
    const title = `Live ${run}`;
    const slug = `live-${run}`;

    await page.goto("/dashboard/services/new");
    await page.getByLabel("Treatment name").fill(title);
    await page.getByLabel("Web address").fill(slug);
    await page.getByLabel("Short description").fill("Added by the e2e test.");
    // New items are shown on the website by default; untick it to save a draft.
    await page.getByLabel("Show on the website").uncheck();
    await page.getByRole("button", { name: "Add treatment" }).click();
    await expect(page).toHaveURL(/\/dashboard\/services$/);

    // Saved as a draft: not on the homepage, no page of its own.
    await page.goto("/");
    await expect(page.getByRole("link", { name: title })).toHaveCount(0);
    expect((await page.goto(`/treatments/${slug}`))?.status()).toBe(404);

    // Publish it: no redeploy, it shows up straight away.
    await page.goto("/dashboard/services");
    await page.getByRole("button", { name: `Publish ${title}` }).click();
    await expect(
      page.getByRole("button", { name: `Hide ${title}` }),
    ).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: title }).click();
    await expect(page).toHaveURL(new RegExp(`/treatments/${slug}$`));
    await expect(
      page.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();

    // Hide it again: gone from the homepage, the page is a 404.
    await page.goto("/dashboard/services");
    await page.getByRole("button", { name: `Hide ${title}` }).click();
    await expect(
      page.getByRole("button", { name: `Publish ${title}` }),
    ).toBeVisible();
    await page.goto("/");
    await expect(page.getByRole("link", { name: title })).toHaveCount(0);
    expect((await page.goto(`/treatments/${slug}`))?.status()).toBe(404);

    // Clean up.
    await page.goto("/dashboard/services");
    await page.getByRole("button", { name: `Delete ${title}` }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await expect(page.getByText(title, { exact: true })).toHaveCount(0);
  });

  test("a published branch exposes its linked treatments and disappears after hiding", async ({
    page,
  }) => {
    const title = `Live Branch ${run}`;
    const slug = `live-branch-${run}`;
    await page.goto("/dashboard/branches/new");
    await page.getByLabel("Branch name").fill(title);
    await page.getByLabel("Web address").fill(slug);
    await page
      .getByRole("checkbox", { name: "General dentistry", exact: true })
      .check();
    await page.getByLabel("Show on the website").check();
    await page.getByRole("button", { name: "Add branch" }).click();
    await expect(page).toHaveURL(/\/dashboard\/branches$/);
    const response = await page.goto(`/branches/${slug}`);
    expect(response?.status()).toBe(200);
    const main = page.locator("main");
    await expect(
      main.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    await expect(
      main.getByRole("link", { name: "General dentistry", exact: true }),
    ).toBeVisible();
    await expect(
      main.getByRole("link", { name: "Get directions" }),
    ).toHaveCount(0);
    await main.getByRole("link", { name: "Book an appointment" }).click();
    await expect(
      page.getByLabel("Branch").locator("option:checked"),
    ).toHaveText(title);
    await page.goto("/dashboard/branches");
    await page.getByRole("button", { name: `Hide ${title}` }).click();
    await expect(
      page.getByRole("button", { name: `Publish ${title}` }),
    ).toBeVisible();
    expect((await page.goto(`/branches/${slug}`))?.status()).toBe(404);
    await page.goto("/dashboard/branches");
    await page.getByRole("button", { name: `Delete ${title}` }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await expect(page.getByText(title, { exact: true })).toHaveCount(0);
  });

  test("an unknown branch or treatment shows the not-found page", async ({
    page,
  }) => {
    for (const path of ["/branches/no-such-branch", "/treatments/no-such"]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(
        page.getByRole("heading", { name: "Page not found" }),
      ).toBeVisible();
    }
  });
});
