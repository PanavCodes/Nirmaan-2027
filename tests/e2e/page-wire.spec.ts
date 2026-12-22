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
