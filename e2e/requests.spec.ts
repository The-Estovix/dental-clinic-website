import { expect, test, type Page } from "@playwright/test";

// Phase 6: a visitor's booking or enquiry reaches the dashboard at once, and the owner can work it.
// Needs the local Supabase stack with the seed applied and an admin account (see dashboard-cms.spec.ts).
// Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run them; without both they skip.
// Each visitor submission counts towards the per-visitor limit (5 an hour); `npm run db:reset` clears it.
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;

async function signIn(page: Page) {
  await page.goto("/dashboard/login");
  await page.getByLabel("Email").fill(email!);
  await page.getByLabel("Password", { exact: true }).fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function book(page: Page, name: string) {
  await page.goto("/book-appointment");
  const form = page.locator("#appointment");
  await expect(
    form.getByRole("button", { name: "Request appointment" }),
  ).toBeEnabled();
  await form.getByLabel("Full name").fill(name);
  await form.getByLabel("Phone").fill("9876543210");
  await form.getByLabel("Branch").selectOption({ label: "Kottayam" });
  await form.getByLabel(/I agree/).check();
  await form.getByRole("button", { name: "Request appointment" }).click();
  await expect(form.getByRole("status")).toContainText(`Thank you, ${name}`);
}

test.describe("requests", () => {
  test.skip(!email || !password, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");

  const run = Date.now().toString(36);

  test("booking options match the chosen branch and never retain an unavailable treatment", async ({
    page,
  }) => {
    await page.goto(
      "/book-appointment?branch=kottayam&treatment=root-canal-treatment",
    );
    const form = page.locator("#appointment");
    await expect(
      form.getByRole("button", { name: "Request appointment" }),
    ).toBeEnabled();
    const treatment = form.getByLabel("Treatment (optional)");
    await expect(treatment.locator("option:checked")).toHaveText(
      "Root canal treatment",
    );
    await form.getByLabel("Branch").selectOption({ label: "Kochi" });
    await expect(treatment.locator("option:checked")).toHaveText(
      "Not sure yet",
    );
    await expect(
      treatment.locator("option").filter({ hasText: "Root canal treatment" }),
    ).toHaveCount(0);
    await expect(
      form.getByText(/previously selected treatment is not offered/),
    ).toBeVisible();
    await treatment.selectOption({ label: "General dentistry" });
    await expect(
      form.getByText(/previously selected treatment is not offered/),
    ).toHaveCount(0);
  });

  test("a booking shows in the dashboard and its status can be changed", async ({
    page,
    browser,
  }) => {
    const name = `Booking ${run}`;
    const visitor = await (await browser.newContext()).newPage();
    await book(visitor, name);
    await visitor.context().close();

    await signIn(page);
    await page.goto(`/dashboard/appointments?q=${encodeURIComponent(name)}`);
    const row = page.getByRole("row", { name: new RegExp(name) });
    await expect(row).toContainText("New");
    await row.getByRole("link", { name }).click();

    await expect(page.getByText("9876543210").first()).toBeVisible();
    await expect(page.getByText("Consent given")).toBeVisible();
    // Let the page hydrate first: a status picked before that is reset to the saved one.
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Status").selectOption("confirmed");
    await page.getByLabel("Internal notes").fill("Called, booked for 4pm");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      page.getByRole("status", { name: "Save confirmation" }),
    ).toHaveText("Saved.");

    // The filter finds it as confirmed, and no longer as new.
    await page.goto(
      `/dashboard/appointments?q=${encodeURIComponent(name)}&status=confirmed`,
    );
    await expect(
      page.getByRole("row", { name: new RegExp(name) }),
    ).toBeVisible();
    await page.goto(
      `/dashboard/appointments?q=${encodeURIComponent(name)}&status=new`,
    );
    await expect(
      page.getByText("No matching appointments").first(),
    ).toBeVisible();
  });

  test("an open dashboard is told about a new booking straight away", async ({
    page,
    browser,
  }) => {
    const name = `Live ${run}`;
    await signIn(page);
    await expect(
      page.getByRole("link", { name: /Appointments/ }),
    ).toBeVisible();
    // The page being visible does not mean the authenticated socket has joined.
    await expect(
      page.getByText("Live updates connected", { exact: true }),
    ).toBeVisible();

    const visitor = await (await browser.newContext()).newPage();
    await book(visitor, name);
    await visitor.context().close();

    await expect(
      page
        .getByRole("status")
        .filter({ hasText: `New appointment from ${name}` }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Appointments.*new/ }),
    ).toBeVisible();
  });

  test("an enquiry reaches the dashboard and can be marked replied", async ({
    page,
    browser,
  }) => {
    const name = `Enquiry ${run}`;
    const visitor = await (await browser.newContext()).newPage();
    await visitor.goto("/");
    const form = visitor.locator("#enquiry");
    await expect(
      form.getByRole("button", { name: "Send message" }),
    ).toBeEnabled();
    await form.getByLabel("Your name").fill(name);
    await form.getByLabel("Email").fill("asha@example.com");
    await form.getByLabel("Your message").fill("Do you offer braces?");
    await form.getByLabel(/I agree/).check();
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(form.getByRole("status")).toContainText(`Thank you, ${name}`);
    await visitor.context().close();

    await signIn(page);
    await page.goto(`/dashboard/enquiries?q=${encodeURIComponent(name)}`);
    await page.getByRole("link", { name }).click();
    await expect(page.getByText("Do you offer braces?")).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Status").selectOption("replied");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      page.getByRole("status", { name: "Save confirmation" }),
    ).toHaveText("Saved.");

    await page.goto(
      `/dashboard/enquiries?q=${encodeURIComponent(name)}&status=replied`,
    );
    await expect(page.getByRole("link", { name })).toBeVisible();
  });

  test("visitors cannot read requests through the dashboard pages", async ({
    page,
  }) => {
    for (const path of ["/dashboard/appointments", "/dashboard/enquiries"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/dashboard\/login/);
    }
  });
});
