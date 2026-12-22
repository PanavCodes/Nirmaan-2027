import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("reduced motion selects the reduced tier", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "reduced");
});

test("all headings and node labels are visible in their final state", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(400); // longer than the 150ms reduced-motion fade budget
  const hidden = await page.locator("h1, h2, h3, [data-node-label]").evaluateAll((els) =>
    els
      .filter((el) => {
        const s = getComputedStyle(el);
        return s.opacity !== "1" || s.visibility === "hidden" || (s.transform !== "none" && s.transform !== "matrix(1, 0, 0, 1, 0, 0)");
      })
      .map((el) => el.textContent?.trim().slice(0, 40)),
  );
  expect(hidden).toEqual([]);
});

test("nothing is still animating after load", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(400);
  const running = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === "running")
      .map((a) => (a.effect instanceof KeyframeEffect ? (a.effect.target as Element | null)?.tagName : "?")),
  );
  expect(running).toEqual([]);
});

test("every node label shows its final status", async ({ page }) => {
  await page.goto("/");
  const statuses = await page.locator("[data-node-label]").evaluateAll((els) =>
    els.map((e) => (e as HTMLElement).dataset.nodeStatus),
  );
  expect(statuses.length).toBe(8);
  expect(new Set(statuses)).toEqual(new Set(["done"]));
});

test("?tier=full plays everything even when the device asks for less motion", async ({ page, isMobile }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  const marquee = page.locator("[data-marquee-track]").first();
  await expect.poll(() => marquee.evaluate((el) => el.getAnimations()[0]?.playState)).toBe("running");
  // The brief and the pipeline pin on desktop only.
  if (!isMobile) await expect(page.locator(".pin-spacer")).toHaveCount(2);
  // An entrance is waiting for its scroll position instead of being skipped.
  await expect(page.locator('[data-podium="1"]')).toHaveCSS("opacity", "0");
  const chevron = page.locator("#faq svg").first();
  expect(await chevron.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0.3s");
});
