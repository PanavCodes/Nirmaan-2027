import { expect, test } from "@playwright/test";
import { content } from "@/content";

const deadline = new Date(content.dates.registrationClose.at).getTime();
const cells = "[data-countdown] .tabular-nums";

test("counts down to the IST deadline from content", async ({ page }) => {
  // 1 day, 11h 59m 30s before 21 Jan 2027 23:59 IST.
  await page.clock.install({ time: deadline - ((24 + 11) * 3600 + 59 * 60 + 30) * 1000 });
  await page.goto("/?tier=reduced");
  await expect(page.locator('[data-countdown="running"]')).toBeVisible();
  await expect(page.locator(cells)).toHaveText(["01", "11", "59", /^(30|29|28)$/]);
});

test("switches to closed state and the timeline CTA at the deadline", async ({ page }) => {
  await page.clock.install({ time: deadline - 3000 });
  await page.goto("/?tier=reduced");
  await expect(page.locator('[data-countdown="running"]')).toBeVisible();
  await expect(page.locator('[data-register="hero"]')).toBeVisible();
  await page.clock.fastForward(5000);
  await expect(page.locator('[data-countdown="closed"]')).toHaveText(content.copy.hero.closedLabel);
  await expect(page.locator('[data-register="hero"]')).toHaveCount(0);
  await expect(page.locator("#top").getByRole("link", { name: content.copy.hero.closedCta })).toHaveAttribute("href", "#timeline");
});

test("full tier rolls digits without breaking the value", async ({ page }) => {
  await page.goto("/?tier=full");
  const sec = page.locator(cells).nth(3);
  const first = await sec.textContent();
  await expect(sec).not.toHaveText(first ?? "", { timeout: 3000 });
  await expect(sec).toHaveText(/^\d\d$/); // ghost digit cleared after its roll
});

test("server HTML has placeholders, never a computed time", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain('data-countdown="pending"');
  expect(html).not.toContain('data-countdown="running"');
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("shows the deadline sentence, hides the empty timer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-countdown]")).toBeHidden();
    await expect(page.locator("[data-countdown-fallback]")).toContainText("21 Jan 2027");
    await expect(page.locator("[data-countdown-fallback]")).toContainText("IST");
  });
});
