import { expect, test } from "@playwright/test";
import { content } from "@/content";

const item = (id: string) => `#faq [data-faq-item="${id}"]`;
const q = (id: string) => `${item(id)} button[aria-expanded]`;
const a = (id: string) => `${item(id)} [role=region]`;
const ids = content.faq.map((f) => f.id);
const byCat = (c: string) => content.faq.filter((f) => f.category === c);

test("filters show counts from content and filter the list", async ({ page }) => {
  await page.goto("/?tier=reduced");
  const group = page.getByRole("group", { name: "Filter questions by topic" });
  await expect(group.getByRole("button", { name: `All (${ids.length})` })).toHaveAttribute("aria-pressed", "true");
  const teams = byCat("teams");
  await group.getByRole("button", { name: `Teams & Eligibility (${teams.length})` }).click();
  await expect(page.locator("#faq [data-faq-item]:visible")).toHaveCount(teams.length);
  await expect(page.locator(item(byCat("logistics")[0].id))).toBeHidden();
});

test("accordion: one open at a time; closed answers are inert", async ({ page }) => {
  await page.goto("/?tier=reduced");
  const [first, second] = ids;
  await expect(page.locator(a(first))).toHaveAttribute("inert", "");
  await page.locator(q(first)).click();
  await expect(page.locator(q(first))).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(`${a(first)} p`)).toBeVisible();
  await page.locator(q(second)).click();
  await expect(page.locator(q(second))).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(q(first))).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(a(first))).toHaveAttribute("inert", "");
});

test("deep link #faq-<id> opens that question", async ({ page }) => {
  const target = byCat("logistics")[0].id;
  await page.goto(`/?tier=reduced#faq-${target}`);
  await expect(page.locator(q(target))).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(item(target))).toBeInViewport();
});

test("full: filtering animates and settles on the right items", async ({ page }) => {
  await page.goto("/?tier=full");
  await page.locator("#faq").scrollIntoViewIfNeeded();
  const rounds = byCat("rounds");
  await page.locator('#faq [data-faq-tab="rounds"]').click();
  await expect(page.locator("#faq [data-faq-item]:visible")).toHaveCount(rounds.length);
  for (const f of rounds) await expect(page.locator(item(f.id))).toHaveCSS("opacity", "1");
});

test("follow links sit below the Still stuck card, LinkedIn first", async ({ page }) => {
  await page.goto("/?tier=reduced");
  const stuck = page.getByRole("complementary", { name: content.copy.faq.stuckTitle });
  const follow = page.getByRole("complementary", { name: content.copy.faq.followTitle });
  const [s, f] = [await stuck.boundingBox(), await follow.boundingBox()];
  expect(f!.y).toBeGreaterThan(s!.y + s!.height);
  expect(f!.x).toBe(s!.x);
  await expect(follow.getByRole("link")).toHaveText([/LinkedIn/, /Instagram/, /Discord/]);
  await expect(follow.getByRole("link").first()).toHaveAttribute("href", content.links.linkedin!);
  await expect(follow.getByRole("link").nth(1)).toHaveAttribute("href", content.links.instagram!);
  await expect(follow.getByRole("link").last()).toHaveAttribute("href", content.links.discord!);
});

for (const tier of ["full", "lite"] as const) {
  test(`switching filters quickly never collapses the list or lets questions cross (${tier})`, async ({ page }) => {
    await page.goto(`/?tier=${tier}`);
    await page.locator('[data-faq-tab="all"]').scrollIntoViewIfNeeded();
    // Checks every frame in the page: the bug (B-016) lasted half a second.
    await page.evaluate(() => {
      const items = [...document.querySelectorAll<HTMLElement>("[data-faq-item]")];
      const list = items[0].parentElement!;
      const bad = new Set<string>();
      const watch = () => {
        const shown = items.filter((el) => !el.hidden).map((el) => el.getBoundingClientRect());
        const box = list.getBoundingClientRect();
        const need = shown.reduce((sum, r) => sum + r.height, 0);
        if (box.height < need - 2) bad.add("list shorter than its questions");
        if (shown.some((r) => r.bottom > box.bottom + 13)) bad.add("question outside the list");
        if (shown.some((r, i) => i > 0 && r.top < shown[i - 1].bottom - 13)) bad.add("questions cross");
        document.body.dataset.faqGlitches = [...bad].join(", ") || "none";
        requestAnimationFrame(watch);
      };
      watch();
    });
    for (const key of ["hackathon", "rounds", "all", "teams", "all"]) {
      await page.locator(`[data-faq-tab="${key}"]`).click();
      await page.waitForTimeout(110); // mid-animation
    }
    await expect(page.locator("#faq [data-faq-item]:visible")).toHaveCount(ids.length);
    for (const id of ids) await expect(page.locator(item(id))).toHaveCSS("opacity", "1");
    await expect(page.locator("body")).toHaveAttribute("data-faq-glitches", "none");
    expect(await page.locator("#faq [data-faq-item][style*=opacity], #faq [data-faq-item][style*=visibility]").count()).toBe(0);
  });
}

test("FAQPage JSON-LD lists every question", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const data = blocks.find((b) => b["@type"] === "FAQPage");
  expect(data).toBeDefined();
  expect(data.mainEntity).toHaveLength(ids.length);
  expect(data.mainEntity[0].name).toBe(content.faq[0].q);
});

test("the underline sits under the active filter, also when filters wrap", async ({ page }) => {
  await page.goto("/?tier=reduced");
  for (const key of ["logistics", "all"]) {
    const tab = page.locator(`[data-faq-tab="${key}"]`);
    await tab.click();
    await expect
      .poll(async () => {
        const [t, u] = await Promise.all([tab.boundingBox(), page.locator("[data-faq-underline]").boundingBox()]);
        return !!t && !!u && Math.abs(u.x - t.x) < 2 && Math.abs(u.y + u.height - (t.y + t.height)) < 2;
      })
      .toBe(true);
  }
});
