import { expect, test } from "@playwright/test";

const row = (n: number) => `[data-ticker] [data-ticker-row="${n}"]`;
/** Runs in the page: only its own arguments exist there, no closures. */
const loopOf = (el: Element) => {
  const track = el.querySelector("[data-marquee-track]");
  const a = track?.getAnimations()[0];
  return a && track ? { state: a.playState, dir: getComputedStyle(track).animationDirection } : null;
};

test("full: two counter-direction rows loop", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator(row(1))).toBeVisible();
  await expect(page.locator(row(2))).toBeVisible();
  const a = await page.locator(row(1)).evaluate(loopOf);
  const b = await page.locator(row(2)).evaluate(loopOf);
  expect(a).toEqual({ state: "running", dir: "normal" });
  expect(b).toEqual({ state: "running", dir: "reverse" });
});

test("full: a fast scroll skews the rows, then they settle", async ({ page, isMobile }) => {
  test.skip(isMobile, "wheel input");
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  const skew = () =>
    page.locator(row(1)).evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).c));
  await page.mouse.move(700, 400);
  let seen = 0;
  for (let i = 0; i < 6 && seen < 0.02; i++) {
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(60);
    seen = Math.max(seen, await skew());
  }
  expect(seen).toBeGreaterThan(0.02);
  await expect.poll(skew, { timeout: 5000 }).toBeLessThan(0.005);
});

test("reduced: one static row", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator(row(1))).toBeVisible();
  await expect(page.locator(row(2))).toBeHidden();
  expect(await page.locator(row(1)).evaluate(loopOf)).toBeNull();
});
