import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function scan(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  // Readable failure output: rule, impact and the first offending selectors.
  return violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
  }));
}

for (const tier of ["reduced", "full"] as const) {
  test(`full page has no WCAG 2.2 AA violations (tier=${tier})`, async ({ page }) => {
    await page.goto(`/?tier=${tier}`);
    await page.waitForLoadState("networkidle");
    expect(await scan(page)).toEqual([]);
  });
}

// Reduced tier = final states: scanning mid-entrance (text at partial opacity)
// reports transient contrast failures that no reader ever sees settle.
test("FAQ with an item open has no violations", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await page.locator("[data-faq-item] button[aria-expanded]").first().click();
  await expect(page.locator("[data-faq-item] button[aria-expanded=true]")).toHaveCount(1);
  // The answer still fades here, as the test device itself allows motion: scan it settled.
  // Finished by hand: a busy test machine can stop drawing frames, which freezes fades.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const running = document.getAnimations().filter((a) => a.playState === "running");
        running.forEach((a) => a.finish());
        return running.length;
      }),
    )
    .toBe(0);
  expect(await scan(page)).toEqual([]);
});

test("chat panel open has no violations, empty and with a reply", async ({ page }) => {
  await page.route("**/api/chat", (route) =>
    route.fulfill({ contentType: "text/plain", body: "On **30 Jan 2027**.\n\n- [Unstop](https://unstop.com)" }),
  );
  await page.goto("/?tier=reduced");
  await page.locator("[data-chat-launcher]").click();
  const panel = page.locator("[data-chat-panel]");
  await expect(panel).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await panel.getByRole("button", { name: "Where is the finale?" }).click();
  await expect(panel.locator('[data-chat-role="assistant"]')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});
