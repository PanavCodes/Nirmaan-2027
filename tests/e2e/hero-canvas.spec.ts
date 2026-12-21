import { expect, test, type Page } from "@playwright/test";

const canvas = "[data-hero-canvas]";

/** Cheap fingerprint of the canvas pixels, to tell "still drawing" from "paused". */
const snapshot = (page: Page) =>
  page.locator(canvas).evaluate((c: HTMLCanvasElement) => c.toDataURL().slice(-200));

/** rAF frames per second over `ms`, measured in the page. */
const fps = (page: Page, ms = 2000) =>
  page.evaluate(
    (ms) =>
      new Promise<number>((resolve) => {
        let n = 0;
        const t0 = performance.now();
        const tick = () => {
          n++;
          if (performance.now() - t0 < ms) requestAnimationFrame(tick);
          else resolve((n * 1000) / (performance.now() - t0));
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );

test.describe("hero canvas", () => {
  test("is decorative and animates on the full tier", async ({ page }) => {
    await page.goto("/?tier=full");
    const el = page.locator(canvas);
    await expect(el).toHaveAttribute("aria-hidden", "true");
    await expect(el).toHaveAttribute("data-animated", "");
    await page.waitForTimeout(1500); // past the load-time rAF starvation (B-008)
    const a = await snapshot(page);
    await page.waitForTimeout(300);
    expect(await snapshot(page)).not.toBe(a);
  });

  test("holds ≥50fps with 4× CPU throttle (desktop) @perf", async ({ page, isMobile }) => {
    test.skip(isMobile, "perf budget is measured on the desktop project");
    await page.goto("/?tier=full");
    await expect(page.locator(canvas)).toHaveAttribute("data-animated", "");
    await page.waitForTimeout(2000);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.mouse.move(700, 300); // pointer attraction active = worst case
    const measured = await fps(page, 3000);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    console.log(`hero canvas fps @4x throttle: ${measured.toFixed(1)}`);
    expect(measured).toBeGreaterThanOrEqual(50);
  });

  test("pauses when scrolled off-screen", async ({ page }) => {
    await page.goto("/?tier=full");
    await expect(page.locator(canvas)).toHaveAttribute("data-animated", "");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(800);
    const a = await snapshot(page);
    await page.waitForTimeout(500);
    expect(await snapshot(page)).toBe(a);
  });

  for (const tier of ["reduced", "lite"] as const) {
    test(`draws one static frame on the ${tier} tier`, async ({ page }) => {
      await page.goto(`/?tier=${tier}`);
      const el = page.locator(canvas);
      await expect(el).toBeAttached();
      await expect(el).not.toHaveAttribute("data-animated");
      await page.waitForTimeout(600);
      const a = await snapshot(page);
      await page.waitForTimeout(500);
      expect(await snapshot(page)).toBe(a);
    });
  }
});
