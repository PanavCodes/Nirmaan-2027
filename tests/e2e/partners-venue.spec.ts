import { expect, test } from "@playwright/test";

const tile = (name: string) => `#partners [data-partner="${name}"]`;
const colour = (name: string) => `${tile(name)} [aria-hidden="true"]:not(.absolute.right-4)`;

test("partners: monochrome, hover fades in colour + connected", async ({ page, isMobile }) => {
  test.skip(isMobile, "hover");
  await page.goto("/?tier=reduced");
  const badge = page.locator(`${tile("Notion")} >> text=connected ✓`);
  await expect(badge).toHaveCSS("opacity", "0");
  await page.locator(tile("Notion")).hover();
  await expect(badge).toHaveCSS("opacity", "1");
  await expect(page.locator(colour("Notion")).first()).toHaveCSS("opacity", "1");
});

test("partners: touch screens show the connected state without hover", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch");
  await page.goto("/?tier=reduced");
  await expect(page.locator(`${tile("Unstop")} >> text=connected ✓`)).toHaveCSS("opacity", "1");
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
