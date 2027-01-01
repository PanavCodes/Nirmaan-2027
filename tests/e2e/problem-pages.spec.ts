import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { content } from "../../src/content";

const { items } = content.problemStatements;

test.describe("homepage cards", () => {
  test("four statements in order, each with its company's logo", async ({ page }) => {
    await page.goto("/?tier=reduced");
    const cards = page.locator("#problems [data-ps-card]");
    await expect(cards).toHaveCount(4);
    for (const [i, ps] of items.entries()) {
      await expect(cards.nth(i)).toHaveAttribute("data-ps-card", ps.id);
      await cards.nth(i).scrollIntoViewIfNeeded(); // logos load lazily
      await expect(cards.nth(i).getByRole("img", { name: ps.company.name })).toBeVisible();
      await expect(cards.nth(i).locator("[data-dot-clock]")).toHaveAttribute("data-value", ps.id.replace("-", ""));
    }
    await expect(page.locator("#problems [data-locked-cards]")).toHaveCount(0);
  });

  test("the hero button leads to them", async ({ page }) => {
    await page.goto("/?tier=reduced");
    await page.locator("[data-hero-problems]").click();
    await expect(page.locator("#problems-title")).toBeInViewport();
  });

  test("a card opens its page in a new tab", async ({ page, context }) => {
    await page.goto("/?tier=reduced");
    const opened = context.waitForEvent("page");
    await page.locator('#problems [data-ps-card="PS-03"]').click();
    const tab = await opened;
    await expect(tab).toHaveURL(/\/problems\/ps-03$/);
    await expect(tab.getByRole("heading", { level: 1 })).toHaveText("Ghost Stock");
  });
});

for (const ps of items) {
  test.describe(ps.id, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/problems/${ps.slug}?tier=reduced`);
    });

    test("number, title, company, and the three buttons", async ({ page }) => {
      await expect(page).toHaveTitle(new RegExp(`^${ps.id} ${ps.title}`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(ps.title);
      await expect(page.locator("[data-problem-number] [data-dot-clock]")).toHaveAttribute("data-value", ps.id.replace("-", ""));
      await expect(page.locator("#top").getByRole("img", { name: ps.company.name })).toBeVisible();
      await expect(page.locator("[data-hero-infinity]")).toHaveCount(1);
      await expect(page.locator('[data-submit="hero"]')).toHaveAttribute("href", content.links.register);
      await expect(page.locator('[data-submit="hero"]')).toHaveAttribute("target", "_blank");
    });

    test("the PDF and the sample data really download", async ({ page, request }) => {
      for (const [kind, magic] of [["pdf", "%PDF"], ["data", "PK"]] as const) {
        const href = await page.locator(`[data-download="${kind}"]`).getAttribute("href");
        const res = await request.get(href!);
        expect(res.status()).toBe(200);
        expect((await res.body()).subarray(0, magic.length).toString()).toBe(magic);
      }
    });

    test("nothing meant for organisers is public", async ({ request }) => {
      const html = await (await request.get(`/problems/${ps.slug}`)).text();
      expect(html).not.toMatch(/organiser notes|sign-off|remove before publishing|scribd|Anshool/i);
    });

    test("contents links lead to every section; no sideways scroll; axe clean", async ({ page }) => {
      const links = page.getByRole("navigation", { name: content.copy.problemPage.contents }).getByRole("link");
      const hrefs = await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
      expect(hrefs.length).toBe(9);
      const ids = await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id));
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
      for (const h of hrefs) await expect(page.locator(h)).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    });
  });
}

test("the menu leads back to the homepage sections", async ({ page, isMobile }) => {
  await page.goto("/problems/ps-01?tier=reduced");
  if (isMobile) {
    await page.locator("[data-mobile-menu-trigger]").click();
    await page.locator("#mobile-menu").getByRole("link", { name: "Prizes" }).click();
  } else {
    await page.locator('[data-nav-link="/#prizes"]').click();
  }
  await expect(page).toHaveURL(/\/#prizes$/);
  await expect(page.locator("#prizes")).toBeInViewport();
});

test("an unknown number is the 404 page", async ({ request }) => {
  expect((await request.get("/problems/ps-09")).status()).toBe(404);
});

test("readable without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/problems/ps-02");
  await expect(page.getByText("Unified lead inbox:")).toBeVisible();
});
