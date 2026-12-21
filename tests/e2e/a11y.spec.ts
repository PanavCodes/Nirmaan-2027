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
  expect(await scan(page)).toEqual([]);
});

// T-28 adds: "chat panel open has no violations" (ARCHITECTURE §2).
