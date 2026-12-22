import { expect, test } from "@playwright/test";
import { content } from "@/content";

test("head: title, description, canonical, OG and Twitter tags", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain(`<title>${content.event.name.replace("'", "&#x27;")}`);
  expect(html).toMatch(/<meta name="description" content="[^"]{80,}"/);
  expect(html).toMatch(/<link rel="canonical" href="https?:\/\/[^"]+"/);
  expect(html).toMatch(/<meta property="og:image" content="https?:\/\/[^"]+\/opengraph-image/);
  expect(html).toContain('<meta property="og:image:width" content="1200"/>');
  expect(html).toContain('<meta name="twitter:card" content="summary_large_image"/>');
  const events = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]))
    .filter((b) => b["@type"] === "Event");
  expect(events).toHaveLength(1);
  expect(events[0].name).toBe(content.event.name);
  expect(events[0].offers.url).toBe(content.links.register);
});

test("share image is a 1200×630 PNG", async ({ request }) => {
  const res = await request.get("/opengraph-image");
  expect(res.headers()["content-type"]).toContain("image/png");
  const png = await res.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  expect(png.length).toBeLessThan(300_000); // WhatsApp drops large previews
});

test("robots.txt and sitemap.xml are reachable and agree", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  const url = robots.match(/Sitemap: (.+)\/sitemap\.xml/)?.[1];
  expect(url).toBeTruthy();
  expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${url}</loc>`);
});

test("404 page: status, copy, way home, no canonical", async ({ page }) => {
  const res = await page.goto("/does-not-exist?tier=reduced");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(content.copy.notFound.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await page.getByRole("link", { name: content.copy.notFound.home }).click();
  await expect(page.locator("[data-hero-title]")).toBeVisible();
});
