import { expect, test } from "@playwright/test";

const drawn = (page: import("@playwright/test").Page) =>
  page.locator("[data-page-wire-path]").evaluate((p: SVGPathElement) => {
    // DrawSVG writes a dasharray "visible gap"; visible fraction = first value / total.
    const dash = getComputedStyle(p).strokeDasharray;
    if (dash === "none") return 1; // DrawSVG clears the dash once fully drawn
    const total = p.getTotalLength();
    const first = parseFloat(dash.split(/[ ,]+/)[0] || "0");
    return total ? Math.min(1, first / total) : 0;
  });

test.describe("page wire (desktop)", () => {
  test.skip(({ isMobile }) => isMobile, "desktop only");

  test("draws further and carries the packet as you scroll", async ({ page }) => {
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect(page.locator("html")).toHaveAttribute("data-staged");
    await expect(page.locator("[data-page-wire-path]")).toHaveAttribute("d", /^M /);
    await page.locator("#about").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const early = await drawn(page);
    await page.locator("#faq").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const late = await drawn(page);
    expect(late).toBeGreaterThan(early);
    await expect(page.locator("[data-page-wire-packet]")).toBeVisible();
  });

  test("reduced tier: complete static wire, no packet", async ({ page }) => {
    await page.goto("/?tier=reduced");
    await expect(page.locator("[data-page-wire-path]")).toHaveAttribute("d", /^M /);
    await expect.poll(() => drawn(page)).toBeGreaterThan(0.99);
    await expect(page.locator("[data-page-wire-packet]")).toBeHidden();
  });
});

test("mobile: no page wire (nav progress wire instead)", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/?tier=full");
  await expect(page.locator("[data-page-wire]")).toBeHidden();
  await expect(page.locator("[data-progress-wire]")).toBeAttached();
});

test("opening a FAQ answer doesn't measure the whole wire again", async ({ page, isMobile }) => {
  test.skip(isMobile, "the wire is desktop only");
  // The page wire re-measured itself after every click: a hitch of up to a second (B-016).
  await page.addInitScript(() => {
    const original = SVGPathElement.prototype.getPointAtLength;
    const counter = window as unknown as { samples: number };
    counter.samples = 0;
    SVGPathElement.prototype.getPointAtLength = function (at) {
      if (this.matches("[data-page-wire-path]")) counter.samples++;
      return original.call(this, at);
    };
  });
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await page.locator("#faq").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500); // fonts and late sections settle
  const samples = () => page.evaluate(() => (window as unknown as { samples: number }).samples);
  const before = await samples();
  expect(before).toBeGreaterThan(0);
  await page.locator("[data-faq-item] button[aria-expanded]").first().click();
  await page.waitForTimeout(3000); // well past the fade and the rebuild delay, also on a busy machine
  expect(await samples()).toBe(before);
});
