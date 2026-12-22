import { expect, test } from "@playwright/test";

const podium = (n: number) => `#prizes [data-podium="${n}"]`;
// Counter = sr-only final value + aria-hidden ticking copy; assert on the visible one.
const total = "#prizes [data-prize-total] [data-counter]";
const amount = (n: number) => `${podium(n)} [data-counter]`;

test("reduced: final numbers, podium as rendered", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator(total)).toHaveText("₹20,000");
  await expect(page.locator(amount(1))).toHaveText("₹11,000");
  await expect(page.locator(amount(2))).toHaveText("₹6,000");
  await expect(page.locator(amount(3))).toHaveText("₹3,000");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("final numbers in the HTML", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(total)).toHaveText("₹20,000");
  });
});

test("full: total counts up, podium rises 3 → 2 → 1, sparks fire and clear", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await expect(page.locator(total)).toHaveText("₹0");
  await expect(page.locator(podium(1))).toHaveCSS("opacity", "0");
  await page.locator(total).scrollIntoViewIfNeeded();
  // Podium just inside the viewport: its amounts must count with the entrance,
  // not wait for each amount line to reach the trigger line.
  await page.locator("#prizes [data-podium-root]").evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.8),
  );
  await expect(page.locator(total)).toHaveText("₹20,000");
  for (const n of [1, 2, 3]) await expect(page.locator(podium(n))).toHaveCSS("opacity", "1");
  await expect(page.locator(amount(1))).toHaveText("₹11,000");
  await expect(page.locator("#prizes [data-spark]").first()).toBeHidden();
});

test("desktop: 1st place sits highest", async ({ page, isMobile }) => {
  test.skip(isMobile, "podium layout is desktop");
  await page.goto("/?tier=reduced");
  const top = (n: number) => page.locator(podium(n)).evaluate((el) => el.getBoundingClientRect().top);
  expect(await top(1)).toBeLessThan(await top(2));
  expect(await top(1)).toBeLessThan(await top(3));
});
