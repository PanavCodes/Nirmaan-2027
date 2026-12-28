import { expect, test } from "@playwright/test";
import { content } from "@/content";

const tile = (name: string) => `#partners [data-partner="${name}"]`;

test("partners: every logo file loads, others are typeset", async ({ page }) => {
  await page.goto("/?tier=reduced");
  for (const p of content.partners) {
    await page.locator(tile(p.name)).scrollIntoViewIfNeeded();
    const img = page.locator(`${tile(p.name)} img`);
    // White like the background inside the I-Foc file, so no box shows around it.
    await expect(page.locator(tile(p.name))).toHaveCSS("background-color", "rgb(255, 255, 255)");
    if (p.logo) await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    else await expect(img).toHaveCount(0);
  }
});

test("organiser: the logo loads in the section and the footer, on dark", async ({ page }) => {
  await page.goto("/?tier=reduced");
  for (const place of ["#partners [data-organiser]", "[data-footer]"]) {
    const logo = page.locator(place).getByRole("img", { name: content.event.organiser.short });
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator("[data-organiser]")).toContainText(content.event.organiser.full);
});

test("partners: hover and keyboard focus show who they are and what they do", async ({ page, isMobile }) => {
  test.skip(isMobile, "hover");
  await page.goto("/?tier=reduced");
  for (const p of content.partners) {
    const about = page.locator(`${tile(p.name)} [data-partner-about]`);
    await expect(about).toHaveCSS("opacity", "0");
    await page.locator(tile(p.name)).hover();
    await expect(about).toHaveCSS("opacity", "1");
    await expect(about).toContainText(p.name);
    if (p.title) await expect(about).toContainText(p.title);
    if (p.about) await expect(about).toContainText(p.about);
  }
  await page.mouse.move(0, 0);
  await page.keyboard.press("Tab"); // keyboard mode, so focus counts as visible
  await page.locator(tile("Notion")).focus();
  await expect(page.locator(`${tile("Notion")} [data-partner-about]`)).toHaveCSS("opacity", "1");
});

test("partners: an open tile is split left and right, and the logo stays clear of the text", async ({ page, isMobile }) => {
  await page.goto("/?tier=reduced");
  for (const width of isMobile ? [360, 440] : [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const p of content.partners) {
      const box = page.locator(tile(p.name));
      await box.scrollIntoViewIfNeeded();
      if (!isMobile) await box.hover();
      const about = box.locator("[data-partner-about]");
      await expect
        .poll(async () => {
          const [t, a, logo] = await Promise.all([box.boundingBox(), about.boundingBox(), box.locator("img").boundingBox()]);
          if (!t || !a || !logo) return "missing";
          if (Math.abs(a.height - t.height) > 1 || Math.abs(a.x - (t.x + t.width / 2)) > 1) return "not split in half";
          return logo.x >= t.x && logo.x + logo.width <= a.x ? "ok" : "logo overlaps";
        }, `${p.name} at ${width}px`)
        .toBe("ok");
      expect(await about.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
    }
  }
});

test("partners: descriptions fit their tile; touch screens show them without hover", async ({ page, isMobile }) => {
  await page.goto("/?tier=reduced");
  for (const p of content.partners) {
    const about = page.locator(`${tile(p.name)} [data-partner-about]`);
    if (isMobile) await expect(about).toHaveCSS("opacity", "1");
    expect(await about.evaluate((el) => el.scrollHeight - el.clientHeight), p.name).toBeLessThanOrEqual(0);
  }
});

test("venue: blueprint map by default; Google map only after a click", async ({ page }) => {
  const google: string[] = [];
  await page.route(/google\.com/, (route) => {
    google.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "text/html", body: "<title>map stub</title>" });
  });
  await page.goto("/?tier=reduced");
  const map = page.locator("#venue [data-venue-map]");
  await expect(map).toHaveAttribute("data-venue-map", "static");
  await expect(map.locator("svg")).toBeVisible();
  expect(google).toHaveLength(0);

  await page.getByRole("button", { name: "Load interactive map" }).click();
  await expect(map).toHaveAttribute("data-venue-map", "live");
  const frame = page.getByTitle("Map of the finale venue");
  await expect(frame).toHaveAttribute("src", /output=embed/);
  await expect(frame).toBeFocused();
  await expect.poll(() => google.length).toBeGreaterThan(0);
});

test("venue: pin pulse stops on reduced", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator("#venue [data-pulse]")).toHaveCSS("animation-name", "none");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("venue: static map + Google Maps link, no swap button", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#venue [data-venue-map] svg")).toBeVisible();
    await expect(page.getByRole("button", { name: "Load interactive map" })).toBeHidden();
    await expect(page.locator("#venue").getByRole("link", { name: /Open in Google Maps/ })).toBeVisible();
  });
});
