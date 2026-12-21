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

test("FAQPage JSON-LD lists every question", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const block = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  expect(block).not.toBeNull();
  const data = JSON.parse(block?.[1] ?? "{}");
  expect(data["@type"]).toBe("FAQPage");
  expect(data.mainEntity).toHaveLength(ids.length);
  expect(data.mainEntity[0].name).toBe(content.faq[0].q);
});
