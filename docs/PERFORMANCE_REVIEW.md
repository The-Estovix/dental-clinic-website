# Public site performance review

Mobile/tablet and embedded hero video now wait for an explicit play action.
Reduced-motion and data-saver preferences disable video. A desktop local clip
can still play automatically; pause controls remain available. Use an actual
optimized clinic poster and appropriately sized videos before launch.

## Read-only deployment smoke test

After installing Chromium (`npx playwright install chromium`), run:

```sh
node scripts/check-public-site.mjs https://your-approved-staging-origin.example
```

The command checks the home and booking pages and up to 40 linked branch and
treatment routes. It reports basic metadata, canonical URLs, horizontal overflow,
HTTP failures, and browser navigation timing. It never submits forms or logs in.
Preview hosts may intentionally name the separately configured canonical production
origin; review the reported difference before approving the release.

## Actual deployment verification

- Run Lighthouse on approved staging with real media on mobile and desktop;
  repeat at least three times using comparable network/device profiles and
  record the median. Review LCP, CLS, and total blocking time as lab signals.
- Verify real-user Core Web Vitals after launch rather than claiming a lab
  score is real-user data. Prioritize poster size, loading stability and video
  transfer costs.
- Check search indexing only after the owner enables it and confirms real
  content, clinic address and canonical domain. Submit the sitemap in Search
  Console and verify actual branch business profiles with the clinic.
- Do not install third-party analytics until the owner approves the privacy and
  consent requirements.

No live measurement, search-console connection, or owner approval is implied
by the presence of these checks.
