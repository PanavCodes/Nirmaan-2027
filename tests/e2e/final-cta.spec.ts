import { expect, test } from "@playwright/test";
import { content } from "@/content";

const run = "#register [data-run]";
const cta = '#register a[data-register="final"]';

test.beforeEach(async ({ context }) => {
  // Never hit the real registration site from tests.
  await context.route(/unstop\.com/, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<title>stub</title>" }));
});

test("run workflow: opens register in a new tab on the click, then runs the graph", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await page.locator(cta).scrollIntoViewIfNeeded();
  await expect(page.locator(run)).toHaveAttribute("data-run", "idle");
  const [popup] = await Promise.all([page.waitForEvent("popup"), page.locator(cta).click()]);
  expect(popup.url()).toContain("unstop.com");
  await expect(page.locator(run)).toHaveAttribute("data-run", "running");
  await expect(page.locator(cta)).toContainText(content.copy.finalCta.running);
  await expect(page.locator(run)).toHaveAttribute("data-run", "done");
  await expect(page.locator(`${run} [data-run-graph]`)).toContainText(content.copy.status.done);
  await expect(page.locator(run)).toHaveAttribute("data-run", "idle", { timeout: 6000 });
  await expect(page.locator(cta)).toContainText(content.copy.finalCta.button);
});

test("reduced: the graph jumps straight to done", async ({ page }) => {
  await page.goto("/?tier=reduced");
  const [popup] = await Promise.all([page.waitForEvent("popup"), page.locator(cta).click()]);
  expect(popup.url()).toContain("unstop.com");
  await expect(page.locator(run)).toHaveAttribute("data-run", "done");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the CTA is a plain new-tab link to the register page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(cta)).toHaveAttribute("href", content.links.register);
    await expect(page.locator(cta)).toHaveAttribute("target", "_blank");
    await expect(page.locator(cta)).toContainText(content.copy.finalCta.button);
  });
});

test("footer wordmark reveals and ends as plain text", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const mark = page.locator("[data-footer-wordmark]");
  await expect(mark).toBeInViewport();
  await expect.poll(() => mark.evaluate((el) => el.children.length), { timeout: 5000 }).toBe(0);
  await expect(mark).toHaveText(content.copy.footer.wordmark);
});

test("footer wordmark fits the screen and links to the socials", async ({ page }) => {
  await page.goto("/?tier=reduced");
  const mark = page.locator("[data-footer-wordmark]");
  await mark.scrollIntoViewIfNeeded();
  const { left, right, vw } = await mark.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { left: r.left, right: r.right, vw: document.documentElement.clientWidth };
  });
  expect(left).toBeGreaterThanOrEqual(0);
  expect(right).toBeLessThanOrEqual(vw);
  const footer = page.locator("[data-footer]");
  await expect(footer.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", content.links.instagram ?? "missing");
  await expect(footer.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", content.links.linkedin ?? "missing");
  await expect(footer.getByRole("link", { name: /Discord/ })).toHaveAttribute("href", content.links.discord ?? "missing");
  await expect(footer.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", content.links.whatsapp);
});

test("back to top returns to the top through Lenis", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.locator("[data-back-to-top]").click();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 8000 }).toBe(0);
});
