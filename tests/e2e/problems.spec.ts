import { expect, test } from "@playwright/test";

const card = (i: number) => `#problems [data-locked-card="${i}"]`;
const wire = (i: number) => `#problems [data-ps-wire="${i}"]`;
const title = (i: number) => `${card(i)} [data-scramble]`;

test("locked: release time shown, cards are decorative", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator("#problems [data-unlock-time]")).toContainText("1 Jan 2027");
  await expect(page.locator("#problems [data-unlock-time]")).toContainText("IST");
  await expect(page.locator("#problems [data-locked-cards]")).toHaveCount(1);
  expect(await page.locator("#problems [data-ps-graph]").evaluate((el) => el.closest("[aria-hidden=true]") !== null)).toBe(
    true,
  );
});

test("reduced: static cards, wires laid out, no scramble", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator(wire(1))).toHaveAttribute("d", /^M /);
  await expect(page.locator(card(0))).toHaveCSS("opacity", "1");
  await page.locator("#problems").scrollIntoViewIfNeeded();
  await page.waitForTimeout(4000);
  await expect(page.locator(title(0))).toHaveText(/^█+$/);
});

test("full: cards connect in sequence, titles re-scramble", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await expect(page.locator(card(4))).toHaveCSS("opacity", "0");
  await page.locator("#problems [data-locked-cards]").scrollIntoViewIfNeeded();
  await expect(page.locator(card(4))).toHaveCSS("opacity", "1");
  await expect(page.locator(title(0))).not.toHaveText(/^█+$/, { timeout: 6000 });
  // Lengths only, never words: same length as the placeholder bar.
  const len = await page.locator(title(0)).evaluate((el) => el.textContent?.length);
  expect(len).toBe(14);
});

test("hover lifts the card and brightens its wire", async ({ page, isMobile }) => {
  test.skip(isMobile, "hover");
  await page.goto("/?tier=reduced");
  await page.locator(card(2)).scrollIntoViewIfNeeded();
  await expect(page.locator(wire(2))).toHaveCSS("opacity", "0.4");
  await page.locator(card(2)).hover();
  await expect(page.locator(wire(2))).toHaveCSS("opacity", "1");
});

test("production never renders statements before release (or the dev fixture)", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).not.toContain("Fixture");
  expect(html).not.toContain("data-ps-dialog");
  expect(html).toContain("data-locked-cards");
});
