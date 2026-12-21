import { expect, test } from "@playwright/test";

const title = "[data-hero-title]";

test("full tier: intro plays and ends on the readable final title", async ({ page }) => {
  await page.goto("/?tier=full");
  const h1 = page.locator(title);
  await expect(h1).toHaveAttribute("data-intro", "playing");
  await expect(h1).toHaveAttribute("data-intro", "done", { timeout: 8_000 });
  await expect(h1).toHaveCSS("opacity", "1");
  await expect(h1).toHaveAccessibleName("NIRMAAN '27");
  await expect(page.locator("[data-title-deva]")).toBeHidden();
  await expect(page.locator("[data-caret]")).toBeHidden();
  // Split spans are reverted: the DOM text is plain again.
  await expect(page.locator("[data-title-word]")).toHaveText("NIRMAAN");
});

test("reduced tier: final title immediately, no intro", async ({ page }) => {
  await page.goto("/?tier=reduced");
  const h1 = page.locator(title);
  await expect(h1).toHaveAttribute("data-intro", "done");
  await expect(h1).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-title-deva]")).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("title is visible (pre-paint hide only applies with JS)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(title)).toHaveCSS("opacity", "1");
    await expect(page.locator(title)).toContainText("NIRMAAN");
  });
});

test("after the intro the title is plain text again (splits reverted)", async ({ page }) => {
  await page.goto("/?tier=full");
  const h1 = page.locator("[data-hero-title]");
  await expect(h1).toHaveAttribute("data-intro", "done", { timeout: 8_000 });
  const wrappers = await h1.evaluate((el) => el.querySelectorAll("[data-title-word] *, [data-title-year] > :not([data-caret])").length);
  expect(wrappers).toBe(0);
});
