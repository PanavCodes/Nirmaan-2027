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
  for (const tier of ["full", "lite"] as const) {
    test(`is decorative and the dots keep moving without a tap (${tier})`, async ({ page }) => {
      await page.goto(`/?tier=${tier}`);
      const el = page.locator(canvas);
      await expect(el).toHaveAttribute("aria-hidden", "true");
      await expect(el).toHaveAttribute("data-animated", "");
      await page.waitForTimeout(1500); // past the load-time rAF starvation (B-008)
      // Movement in the whole picture, not just its last rows.
      const picture = () => el.evaluate((c: HTMLCanvasElement) => c.toDataURL());
      const a = await picture();
      await page.waitForTimeout(400);
      expect(await picture()).not.toBe(a);
    });
  }

  test("a phone that reports few cores (every iPhone) still gets moving dots", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 4 }));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "lite");
    await expect(page.locator(canvas)).toHaveAttribute("data-animated", "");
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

  for (const tier of ["full", "lite", "reduced"] as const) {
    test(`a tap adds a bright node wired to its neighbours, then it goes (${tier})`, async ({ page, isMobile }) => {
      await page.goto(`/?tier=${tier}`);
      await expect(page.locator(canvas)).toBeVisible();
      // Pixels in the accent colour: only a visitor's own nodes and wires use it.
      const accent = () =>
        page.locator(canvas).evaluate((c: HTMLCanvasElement) => {
          const hex = getComputedStyle(document.documentElement).getPropertyValue("--color-signal").trim();
          const want = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
          const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
          let n = 0;
          for (let i = 0; i < d.length; i += 4)
            // Tight: the infinity's highlight is a close violet, 16 steps away in green.
            if (d[i + 3] > 100 && want.every((v, k) => Math.abs(d[i + k] - v) < 8)) n++;
          return n;
        });
      // A few blended pixels (a white packet over a violet wire) can match by chance.
      expect(await accent()).toBeLessThan(40);
      // Text counts as background: it covers most of the hero on phones.
      const intro = page.locator("#top p").nth(1);
      if (isMobile) await intro.tap();
      else await intro.click();
      await expect.poll(accent).toBeGreaterThan(100);
      await expect.poll(accent, { timeout: 12_000 }).toBeLessThan(40);
    });
  }

  test("a device that can't keep up gets a still infinity, and the graph keeps moving", async ({ page }) => {
    // About 20 frames a second, whatever the machine running the test.
    await page.addInitScript(() => {
      window.requestAnimationFrame = (cb) => window.setTimeout(() => cb(performance.now()), 50);
      window.cancelAnimationFrame = (id) => window.clearTimeout(id);
    });
    await page.goto("/?tier=lite");
    const infinity = page.locator("[data-hero-infinity]");
    await expect(infinity).toHaveAttribute("data-level", "2", { timeout: 25_000 });
    const picture = (selector: string) =>
      page.locator(selector).evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const [still, moving] = [await picture("[data-hero-infinity]"), await picture(canvas)];
    await page.waitForTimeout(500);
    expect(await picture("[data-hero-infinity]")).toBe(still);
    expect(await picture(canvas)).not.toBe(moving);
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

  test("draws one static frame on the reduced tier", async ({ page }) => {
    await page.goto("/?tier=reduced");
    const el = page.locator(canvas);
    await expect(el).toBeAttached();
    await expect(el).not.toHaveAttribute("data-animated");
    await page.waitForTimeout(600);
    const a = await snapshot(page);
    await page.waitForTimeout(500);
    expect(await snapshot(page)).toBe(a);
  });
});
