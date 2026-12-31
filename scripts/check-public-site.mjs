/**
 * Read-only, bounded public-page smoke check against a user-selected deployment.
 * Never signs in, submits forms, follows external sites, or visits dashboard URLs.
 * Navigation timing is NOT a Lighthouse/Core Web Vitals result.
 */
import { chromium } from "@playwright/test";

const target = new URL(process.argv[2] ?? "http://localhost:3000");
if (
  !["http:", "https:"].includes(target.protocol) ||
  target.username ||
  target.password ||
  target.pathname !== "/" ||
  target.search ||
  target.hash
) {
  throw new Error("Pass a deployment origin, e.g. https://clinic.example");
}
const origin = target.origin;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
const visited = new Set();
const pending = ["/", "/book-appointment"];
const report = [];
try {
  while (pending.length && visited.size < 40) {
    const path = pending.shift();
    if (visited.has(path)) continue;
    visited.add(path);
    try {
      const response = await page.goto(origin + path, {
        waitUntil: "domcontentloaded",
        timeout: 20000,
      });
      const sameOrigin = new URL(page.url()).origin === origin;
      if (!sameOrigin) throw new Error("Unexpected off-origin navigation");
      const data = await page.evaluate(() => ({
        title: document.title,
        description:
          document
            .querySelector('meta[name="description"]')
            ?.getAttribute("content") || "",
        canonical:
          document
            .querySelector('link[rel="canonical"]')
            ?.getAttribute("href") || "",
        robots:
          document
            .querySelector('meta[name="robots"]')
            ?.getAttribute("content") || "",
        overflow: document.documentElement.scrollWidth > innerWidth,
        domContentLoadedMs: Math.round(
          performance.getEntriesByType("navigation")[0]
            ?.domContentLoadedEventEnd ?? 0,
        ),
        links: Array.from(document.querySelectorAll("a[href]"), (a) => a.href),
      }));
      const errors = [];
      if (!response?.ok()) errors.push(`HTTP ${response?.status() ?? "none"}`);
      if (!data.title || !data.description)
        errors.push("Missing title or description");
      if (data.canonical && new URL(data.canonical).origin !== origin)
        errors.push(
          "Canonical differs from deployment origin; verify intended production domain",
        );
      if (data.overflow) errors.push("Horizontal overflow");
      for (const link of data.links) {
        const url = new URL(link);
        if (
          url.origin === origin &&
          /^\/(?:branches|treatments)\/[a-z0-9-]+$/.test(url.pathname) &&
          !visited.has(url.pathname) &&
          !pending.includes(url.pathname)
        )
          pending.push(url.pathname);
      }
      const { links, ...summary } = data;
      void links;
      report.push({ path, ...summary, errors });
    } catch (error) {
      report.push({
        path,
        errors: [error instanceof Error ? error.message : "Navigation failed"],
      });
    }
  }
  console.log(
    JSON.stringify(
      { origin, visited: report, remaining: pending.length },
      null,
      2,
    ),
  );
  if (pending.length || report.some((row) => row.errors.length))
    process.exitCode = 1;
} finally {
  await browser.close();
}
