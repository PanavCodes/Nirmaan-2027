import { expect, test } from "@playwright/test";

const widget = "#eligibility [data-team-size]";
const radio = (n: number) => `${widget} [data-size="${n}"]`;
const avatar = (n: number) => `${widget} [data-avatar="${n}"]`;
const caption = `${widget} [data-team-caption]`;

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all three captions as a list, no widget", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#eligibility [data-team-captions] li")).toHaveCount(3);
    await expect(page.locator("#eligibility [data-team-captions]")).toBeVisible();
    await expect(page.locator(widget)).toBeHidden();
  });
});

test("radio group: click and keyboard change size, caption and avatars", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator("#eligibility [data-team-captions]")).toBeHidden();
  await expect(page.getByRole("radiogroup", { name: "Team size" })).toBeVisible();
  await expect(page.locator(radio(1))).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(caption)).toHaveText("Solo? Absolutely allowed.");
  await expect(page.locator(avatar(2))).toBeHidden();

  await page.locator(radio(3)).click();
  await expect(page.locator(caption)).toHaveText("Full squad. Max team size.");
  await expect(page.locator(avatar(3))).toBeVisible();

  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(radio(2))).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(radio(2))).toBeFocused();
  await expect(page.locator(caption)).toHaveText("Duo. Split the build and the pitch.");
  await expect(page.locator(avatar(3))).toBeHidden();
  await page.keyboard.press("Home");
  await expect(page.locator(radio(1))).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("End");
  await expect(page.locator(radio(3))).toHaveAttribute("aria-checked", "true");
});

test("dragging the thumb snaps to the nearest size", async ({ page, isMobile }) => {
  test.skip(isMobile, "mouse drag");
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  const group = page.getByRole("radiogroup", { name: "Team size" });
  await group.scrollIntoViewIfNeeded();
  const box = await group.boundingBox();
  if (!box) throw new Error("no radiogroup box");
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height / 2, { steps: 6 });
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator(radio(3))).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(avatar(3))).toHaveCSS("opacity", "1");
});

test("full: chips stagger in on first view", async ({ page }) => {
  await page.goto("/?tier=full");
  const chips = page.locator("#eligibility [data-eligibility-chips] > li");
  await expect(chips.last()).toHaveCSS("opacity", "0");
  await page.locator("#eligibility [data-eligibility-chips]").scrollIntoViewIfNeeded();
  await expect(chips.last()).toHaveCSS("opacity", "1");
});
