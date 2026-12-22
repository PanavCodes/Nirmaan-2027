import { expect, test } from "@playwright/test";

const track = "#timeline [data-pipeline]";
const details = (id: string) => `#timeline [data-stage="${id}"] [data-stage-details]`;
const allIds = ["registration", "round1", "regClose", "shortlist", "finale"];

test("run-log lines come from content; date-only moments get no invented time", async ({ page }) => {
  await page.goto("/?tier=reduced");
  const log = (id: string) => page.locator(`#timeline [data-stage="${id}"] [data-run-log]`);
  await expect(log("round1")).toHaveText("[12:00:00] round1.start()");
  await expect(log("registration")).toHaveText("[23:59:00] registration.end()");
  await expect(log("shortlist")).toHaveText("[--:--:--] shortlist.start()");
});

test("reduced: vertical list, every stage expanded, no pin", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator(track)).toHaveCSS("display", "block");
  for (const id of allIds) await expect(page.locator(details(id))).toBeVisible();
  await expect(page.locator(".pin-spacer:has(> #timeline)")).toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("vertical and fully expanded", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(track)).toHaveCSS("display", "block");
    for (const id of allIds) await expect(page.locator(details(id))).toBeVisible();
  });
});

test("full desktop: horizontal pinned run expands each stage as the packet arrives", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop only");
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await expect(page.locator(track)).toHaveCSS("display", "flex");
  const spacer = page.locator(".pin-spacer:has(> #timeline)");
  await expect(spacer).toHaveCount(1);
  await expect(page.locator(details("finale"))).toBeHidden();

  const end = await spacer.evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
  await page.evaluate((y) => window.scrollTo(0, y), end);
  for (const id of allIds) await expect(page.locator(details(id))).toBeVisible();
  const x = await page.locator(track).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  expect(x).toBeLessThan(-100);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator(details("finale"))).toBeHidden();
});

test("lite desktop: vertical, not pinned", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop only");
  await page.goto("/?tier=lite");
  await expect(page.locator(track)).toHaveCSS("display", "block");
  await expect(page.locator(".pin-spacer:has(> #timeline)")).toHaveCount(0);
});

test("mobile: vertical, stages open as they enter", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/?tier=full");
  await expect(page.locator(track)).toHaveCSS("display", "block");
  await expect(page.locator(details("finale"))).toBeHidden();
  await page.locator('#timeline [data-stage="finale"]').evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.4),
  );
  await expect(page.locator(details("finale"))).toBeVisible();
});
