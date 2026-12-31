import { expect, test } from "@playwright/test";

test("unapproved deployments are excluded from search", async ({
  page,
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Disallow: /");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).not.toContain("<loc>");

  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /.+/,
  );
  await page.goto("/book-appointment");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /Book an appointment/,
  );
  await page.goto("/dashboard/login");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("booking FAQ clarifies requests without promising appointment availability", async ({
  page,
}) => {
  await page.goto("/book-appointment");
  const section = page.locator("#booking-faq");
  await expect(
    section.getByRole("heading", { name: "Appointment questions" }),
  ).toBeVisible();
  await section
    .getByText("Is submitting this form a confirmed appointment?")
    .click();
  await expect(
    section.getByText(
      "No. This form sends an appointment request. The clinic will contact you to confirm the date and time.",
    ),
  ).toBeVisible();
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(
    0,
  );
});
