import { expect, test, type Page } from "@playwright/test";

// End-to-end checks of the Phase 4 content management screens.
// They need the local Supabase stack with the seed applied and an admin account, for example one made with
// scripts/create-owner.mjs. Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run them; without both they skip.
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;

test.describe("content management", () => {
  test.skip(!email || !password, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");
  // The tests share one database, so they run one after another.
  test.describe.configure({ mode: "serial" });

  const run = Date.now().toString(36);

  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password", { exact: true }).fill(password!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  const fakeImage = {
    name: "fake.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("<script>alert(1)</script>"),
  };

  async function deleteFromList(page: Page, name: string) {
    await page.getByRole("button", { name: `Delete ${name}` }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);
  }

  test("testimonial: create, approve, edit and delete", async ({ page }) => {
    const name = `Patient ${run}`;
    await page.goto("/dashboard/testimonials/new");
    await page.getByLabel("Patient name").fill(name);
    await page
      .getByLabel("What the patient said")
      .fill("Gentle, thorough and kind.");
    await page.getByRole("button", { name: "Add testimonial" }).click();
    await expect(page).toHaveURL(/\/dashboard\/testimonials$/);
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: `Approve ${name}` }).click();
    await expect(
      page.getByRole("button", { name: `Hide ${name}` }),
    ).toBeVisible();

    await page.getByRole("link", { name: `Edit ${name}` }).click();
    await expect(
      page.getByRole("button", { name: "Save changes" }),
    ).toBeEnabled();
    await page.getByLabel("Source").fill("Google reviews");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      page.getByRole("status", { name: "Save confirmation" }),
    ).toHaveText("Saved.");

    await page.goto("/dashboard/testimonials");
    await deleteFromList(page, name);
  });

  test("testimonial: invalid rating text is rejected", async ({ page }) => {
    await page.goto("/dashboard/testimonials/new");
    await page.getByLabel("Patient name").fill("X");
    await page.getByRole("button", { name: "Add testimonial" }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();
    await expect(page).toHaveURL(/testimonials\/new$/);
  });

  test("treatments: create, reorder and delete", async ({ page }) => {
    const first = `Alpha ${run}`;
    const second = `Beta ${run}`;
    for (const title of [first, second]) {
      await page.goto("/dashboard/services/new");
      await page.getByLabel("Treatment name").fill(title);
      await page.getByRole("button", { name: "Add treatment" }).click();
      await expect(page).toHaveURL(/\/dashboard\/services$/);
    }

    const titles = () =>
      page.locator("ol > li p.font-medium").allTextContents();
    expect((await titles()).filter((t) => t === first || t === second)).toEqual(
      [first, second],
    );

    await page.getByRole("button", { name: `Move ${first} down` }).click();
    await expect
      .poll(async () =>
        (await titles()).filter((t) => t === first || t === second),
      )
      .toEqual([second, first]);

    // Wait for the server save, not just the optimistic reorder, before reloading.
    await expect(
      page.getByRole("status").filter({ hasText: "Order saved." }),
    ).toBeVisible();
    await page.reload();
    expect((await titles()).filter((t) => t === first || t === second)).toEqual(
      [second, first],
    );

    await deleteFromList(page, first);
    await deleteFromList(page, second);
  });

  test("treatments: selections survive validation, edit and reload", async ({
    page,
  }) => {
    const title = `Linked treatment ${run}`;
    await page.goto("/dashboard/services/new");
    const kottayam = page.getByRole("checkbox", {
      name: "Kottayam",
      exact: true,
    });
    const kochi = page.getByRole("checkbox", { name: "Kochi", exact: true });
    await kottayam.check();
    await kochi.check();
    await page.getByRole("button", { name: "Add treatment" }).click();
    await expect(page.getByText(/Fix the highlighted fields/)).toBeVisible();
    await expect(kottayam).toBeChecked();
    await expect(kochi).toBeChecked();
    await page.getByLabel("Treatment name").fill(title);
    await page.getByRole("button", { name: "Add treatment" }).click();
    await expect(page).toHaveURL(/\/dashboard\/services$/);
    await page.getByRole("link", { name: `Edit ${title}` }).click();
    await expect(kottayam).toBeChecked();
    await expect(kochi).toBeChecked();
    await kottayam.uncheck();
    await page.getByLabel("Short description").fill("Updated description");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      page.getByRole("status", { name: "Save confirmation" }),
    ).toHaveText("Saved.");
    await page.reload();
    await expect(kottayam).not.toBeChecked();
    await expect(kochi).toBeChecked();
    await expect(page.getByLabel("Short description")).toHaveValue(
      "Updated description",
    );
    await page.goto("/dashboard/services");
    await deleteFromList(page, title);
  });

  test("treatments: a duplicate web address is explained", async ({ page }) => {
    const title = `Dup ${run}`;
    for (const expectRedirect of [true, false]) {
      await page.goto("/dashboard/services/new");
      await page.getByLabel("Treatment name").fill(title);
      await page.getByRole("button", { name: "Add treatment" }).click();
      if (expectRedirect) {
        await expect(page).toHaveURL(/\/dashboard\/services$/);
      } else {
        await expect(page.getByText(/already used/)).toBeVisible();
      }
    }
    await page.goto("/dashboard/services");
    await deleteFromList(page, title);
  });

  test("branch: reject a non-image file, publish a real photo, delete", async ({
    page,
  }) => {
    const name = `Branch ${run}`;
    await page.goto("/dashboard/branches/new");
    await page.getByLabel("Branch name").fill(name);
    await page.getByLabel("Phone numbers").fill("+91 98765 43210");
    await page.getByLabel("Opening hours").fill("Mon - Sat | 9 AM - 6 PM");
    await page.getByLabel("Add photos").setInputFiles(fakeImage);
    await page.getByRole("button", { name: "Add branch" }).click();
    await expect(page.getByText(/Wrong file type/)).toBeVisible();
    await expect(page).toHaveURL(/branches\/new$/);

    // A tiny, valid PNG test fixture, not real clinic content.
    await page.getByLabel("Add photos").setInputFiles({
      name: "test-clinic.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGPgL8sDIgYIBQAZJgPNYghy3gAAAABJRU5ErkJggg==",
        "base64",
      ),
    });
    await expect(page.getByText("Ready to save: test-clinic.png")).toBeVisible({
      timeout: 15000,
    });
    await page.getByLabel("Show on the website").check();
    await page.getByRole("button", { name: "Add branch" }).click();
    await expect(page).toHaveURL(/\/dashboard\/branches$/);
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.goto(`/branches/branch-${run}`);
    const photo = page.getByRole("img", { name: `${name} clinic photo 1` });
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect
      .poll(() => photo.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);

    await page.goto("/");
    const cardPhoto = page.getByRole("img", { name: `${name} clinic` });
    await cardPhoto.scrollIntoViewIfNeeded();
    await expect(cardPhoto).toBeVisible();

    await page.goto("/dashboard/branches");
    await deleteFromList(page, name);
  });

  test("branch: bad phone and non-https map link are rejected", async ({
    page,
  }) => {
    await page.goto("/dashboard/branches/new");
    await page.getByLabel("Branch name").fill(`Bad ${run}`);
    await page.getByLabel("Phone numbers").fill("123");
    await page.getByLabel("Map link").fill("http://maps.example.com");
    await page.getByRole("button", { name: "Add branch" }).click();
    await expect(page.getByText(/valid phone numbers/)).toBeVisible();
    await expect(page.getByText(/must start with https/)).toBeVisible();
    // What was typed is still there.
    await expect(page.getByLabel("Branch name")).toHaveValue(`Bad ${run}`);
  });

  test("doctors and staff are separate lists", async ({ page }) => {
    const doctor = `Dr ${run}`;
    const staff = `Nurse ${run}`;
    await page.goto("/dashboard/doctors/new");
    await page.getByLabel("Name").fill(doctor);
    await page.getByRole("button", { name: "Add doctor" }).click();
    await expect(page).toHaveURL(/\/dashboard\/doctors$/);

    await page.goto("/dashboard/staff/new");
    await page.getByLabel("Name").fill(staff);
    await page.getByRole("button", { name: "Add staff member" }).click();
    await expect(page).toHaveURL(/\/dashboard\/staff$/);
    await expect(page.getByText(staff, { exact: true })).toBeVisible();
    await expect(page.getByText(doctor, { exact: true })).toHaveCount(0);

    await deleteFromList(page, staff);
    await page.goto("/dashboard/doctors");
    await deleteFromList(page, doctor);
  });

  test("gallery: hosted video link works, fake image is rejected", async ({
    page,
  }) => {
    const caption = `Clip ${run}`;
    await page.goto("/dashboard/gallery/new");
    await page.getByLabel("Type").selectOption("video");
    await page
      .getByLabel(/paste a link to a hosted video/i)
      .fill("https://example.com/clip.mp4");
    await page.getByLabel("Category").fill("Tour");
    await page.getByLabel("Caption").fill(caption);
    await page.getByRole("button", { name: "Add to gallery" }).click();
    await expect(page).toHaveURL(/\/dashboard\/gallery$/);
    await expect(page.getByText(caption, { exact: true })).toBeVisible();

    // Exercise the published gallery without requesting a third-party video.
    await page.route("https://example.com/clip.mp4", (route) => route.abort());
    await page.goto("/");
    await page.getByRole("button", { name: `Open ${caption}` }).click();
    const viewer = page.getByRole("dialog", { name: "Gallery viewer" });
    const video = viewer.locator("video");
    await expect(video).toHaveAttribute("src", "https://example.com/clip.mp4");
    await expect(video).toHaveAttribute("controls", "");
    await expect(
      viewer.getByRole("link", { name: "Open video source" }),
    ).toHaveAttribute("href", "https://example.com/clip.mp4");
    await viewer.getByRole("button", { name: "Close" }).click();
    await expect(viewer.locator("video")).toHaveCount(0);

    await page.goto("/dashboard/gallery");
    await deleteFromList(page, caption);

    await page.goto("/dashboard/gallery/new");
    await page.getByLabel("Image", { exact: true }).setInputFiles(fakeImage);
    await page.getByLabel("Category").fill("Tour");
    await page.getByRole("button", { name: "Add to gallery" }).click();
    await expect(page.getByText(/Wrong file type/)).toBeVisible();
  });

  test("gallery: an oversize image is refused", async ({ page }) => {
    await page.goto("/dashboard/gallery/new");
    const input = page.getByLabel("Image", { exact: true });
    await expect(input).toBeEnabled();
    await input.setInputFiles({
      name: "big.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.alloc(6 * 1024 * 1024, 0xff),
    });
    await expect(page.getByText(/too large/)).toBeVisible();
  });

  test("website content: save the heading and reject a script link", async ({
    page,
  }) => {
    await page.goto("/dashboard/website-content");
    const heading = page.getByLabel("Heading").first();
    const original = await heading.inputValue();

    await heading.fill(`Heading ${run}`);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      page.getByRole("status", { name: "Save confirmation" }),
    ).toHaveText("Saved.");
    await page.reload();
    await expect(page.getByLabel("Heading").first()).toHaveValue(
      `Heading ${run}`,
    );

    await page.getByLabel("Main button goes to").fill("javascript:alert(1)");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText(/Use a page like/)).toBeVisible();

    await page.goto("/dashboard/website-content");
    await page.getByLabel("Heading").first().fill(original);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(
      page.getByRole("status", { name: "Save confirmation" }),
    ).toHaveText("Saved.");
  });

  test("settings: a non-https social link is rejected", async ({ page }) => {
    await page.goto("/dashboard/settings");
    await page.getByLabel("Facebook link").fill("http://facebook.com/x");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText(/must start with https/)).toBeVisible();
  });

  test("preview: drafts show with drafts on and not in published only", async ({
    page,
  }) => {
    const title = `Draft ${run}`;
    await page.goto("/dashboard/services/new");
    await page.getByLabel("Treatment name").fill(title);
    await page.getByLabel("Show on the website").uncheck();
    await page.getByRole("button", { name: "Add treatment" }).click();
    await expect(page).toHaveURL(/\/dashboard\/services$/);

    await page.goto("/dashboard/preview");
    await expect(
      page.getByRole("region", { name: "Homepage preview" }),
    ).toContainText(title);
    await page.goto("/dashboard/preview?view=live");
    await expect(
      page.getByRole("region", { name: "Homepage preview" }),
    ).not.toContainText(title);

    await page.goto("/dashboard/services");
    await deleteFromList(page, title);
  });

  test("signed-out visitors cannot open a management page", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto("/dashboard/branches/new");
    await expect(page).toHaveURL(/\/dashboard\/login/);
    await context.close();
  });
});
