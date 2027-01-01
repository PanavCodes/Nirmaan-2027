import { expect, test, type Page } from "@playwright/test";
import { content } from "@/content";

const release = new Date(content.dates.problemStatementsRelease.at).getTime();
const deadline = new Date(content.dates.registrationClose.at).getTime();
const clock = "[data-countdown] [data-dot-clock]";

/** Counts canvas pixels: all drawn ones, and those in the accent colour. */
const pixels = (page: Page) =>
  page.locator(`${clock} canvas`).evaluate((c: HTMLCanvasElement) => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue("--color-signal").trim();
    const want = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let drawn = 0;
    let accent = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 100) continue;
      drawn++;
      if (want.every((v, k) => Math.abs(d[i + k] - v) < 14)) accent++;
    }
    return { drawn, accent };
  });

// The timer is gone after the release, so these tests run as if it were two days before.
test.beforeEach(({ page }) => page.clock.setSystemTime(release - 2 * 86_400_000));

test("counts down to the problem statement release from content", async ({ page }) => {
  // 1 day, 11h 59m 30s before 1 Jan 2027 12:00 IST.
  // Frozen clock: a slow load under parallel runs can't drift the seconds.
  await page.clock.setFixedTime(release - ((24 + 11) * 3600 + 59 * 60 + 30) * 1000);
  await page.goto("/?tier=reduced");
  await expect(page.locator('[data-countdown="running"]')).toContainText(content.copy.hero.countdownLabel);
  await expect(page.locator(clock)).toHaveAttribute("data-value", "01:11:59:30");
  await expect.poll(async () => (await pixels(page)).drawn).toBeGreaterThan(500);
});

test("the timer goes away at the release; registration stays open", async ({ page }) => {
  await page.clock.install({ time: release - 60_000 });
  await page.goto("/?tier=reduced");
  await expect(page.locator('[data-countdown="running"]')).toBeVisible();
  await page.clock.fastForward(65_000);
  await expect(page.locator("[data-countdown]")).toHaveCount(0);
  await expect(page.locator('[data-register="hero"]')).toBeVisible();
  await expect(page.locator("[data-registration-closed]")).toHaveCount(0);
});

test("switches to closed state and the timeline CTA at the registration deadline", async ({ page }) => {
  // A minute of headroom so a slow load never crosses the deadline early.
  await page.clock.install({ time: deadline - 60_000 });
  await page.goto("/?tier=reduced");
  await expect(page.locator('[data-register="hero"]')).toBeVisible();
  await page.clock.fastForward(65_000);
  await expect(page.locator("[data-registration-closed]")).toHaveText(content.copy.hero.closedLabel);
  await expect(page.locator('[data-register="hero"]')).toHaveCount(0);
  await expect(page.locator("#top").getByRole("link", { name: content.copy.hero.closedCta })).toHaveAttribute("href", "#timeline");
});

test("ticks every second on the full tier", async ({ page }) => {
  await page.goto("/?tier=full");
  const el = page.locator(clock);
  await expect(el).toHaveAttribute("data-value", /^\d\d:\d\d:\d\d:\d\d$/);
  const first = await el.getAttribute("data-value");
  await expect(el).not.toHaveAttribute("data-value", first ?? "");
});

for (const tier of ["full", "lite", "reduced"] as const) {
  test(`dots react to a pointer and recover (${tier})`, async ({ page }) => {
    await page.goto(`/?tier=${tier}`);
    await expect.poll(async () => (await pixels(page)).drawn).toBeGreaterThan(500);
    expect((await pixels(page)).accent).toBe(0);
    await page.locator(clock).hover();
    await expect.poll(async () => (await pixels(page)).accent).toBeGreaterThan(20);
    await page.mouse.move(5, 300);
    await expect.poll(async () => (await pixels(page)).accent).toBe(0);
  });
}

test("a tap scatters the dots, and doesn't add a node behind them", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch input");
  await page.goto("/?tier=lite");
  await expect.poll(async () => (await pixels(page)).drawn).toBeGreaterThan(500);
  // The background moves by itself, so look for a visitor node's own colour.
  const nodePixels = () =>
    page.locator("[data-hero-canvas]").evaluate((c: HTMLCanvasElement) => {
      const hex = getComputedStyle(document.documentElement).getPropertyValue("--color-signal").trim();
      const want = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4)
        if (d[i + 3] > 100 && want.every((v, k) => Math.abs(d[i + k] - v) < 8)) n++; // tight: the infinity's highlight is close
      return n;
    });
  // The flash lasts about 250ms, which polling from here can miss: watch every frame in the page.
  await page.locator(`${clock} canvas`).evaluate((c: HTMLCanvasElement) => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue("--color-signal").trim();
    const want = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const watch = () => {
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4)
        if (d[i + 3] > 100 && want.every((v, k) => Math.abs(d[i + k] - v) < 14)) n++;
      if (n > 20) c.dataset.flashed = "";
      else requestAnimationFrame(watch);
    };
    watch();
  });
  await page.locator(clock).tap();
  await expect(page.locator(`${clock} canvas`)).toHaveAttribute("data-flashed", "");
  expect(await nodePixels()).toBeLessThan(40); // a node would live for 6s
  await expect.poll(async () => (await pixels(page)).accent).toBe(0);
  expect(await nodePixels()).toBeLessThan(40);
  // Control: the same check does see a node when the tap is outside the countdown.
  await page.locator("#top p").nth(1).tap();
  await expect.poll(nodePixels).toBeGreaterThan(100);
});

test("big digits: one line on wide screens, two on phones", async ({ page, isMobile }) => {
  await page.goto("/?tier=lite");
  const box = await page.locator(clock).boundingBox();
  const digit = isMobile ? (box!.height * 15) / 38 : box!.height;
  expect(digit).toBeGreaterThan(isMobile ? 55 : 110); // was 43 and 76 before D-032
  await expect(page.locator("[data-countdown] :text-is('Sec'):visible")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("the chat button leaves the numbers and their labels free", async ({ page, isMobile }) => {
  for (const width of isMobile ? [360, 390, 440] : [1024, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/?tier=lite");
    const timer = await page.locator("[data-countdown]").boundingBox();
    const chat = await page.locator("[data-chat-launcher]").boundingBox();
    // Beside it, not under it: so it stays free at every scroll position.
    expect(timer!.x + timer!.width, `${width}px`).toBeLessThanOrEqual(chat!.x);
  }
});

test("server HTML has placeholders, never a computed time", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain('data-countdown="pending"');
  expect(html).not.toContain('data-countdown="running"');
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("shows the release date sentence, hides the empty timer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-countdown]")).toBeHidden();
    await expect(page.locator("[data-countdown-fallback]")).toContainText("1 Jan 2027, 12:00 PM");
    await expect(page.locator("[data-countdown-fallback]")).toContainText("IST");
  });
});
