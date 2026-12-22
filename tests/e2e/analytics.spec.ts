import { expect, test, type Page } from "@playwright/test";

/* T-30. Vercel's script isn't loaded locally, so its queue function is stubbed. */
type Sent = { name: string; data: Record<string, unknown> };

const sent = (page: Page) => page.evaluate(() => (window as unknown as { sent: Sent[] }).sent);

test.beforeEach(async ({ page, context }) => {
  await context.route(/unstop\.com/, (r) => r.fulfill({ contentType: "text/html", body: "<title>stub</title>" }));
  await page.route("**/api/chat", (r) => r.fulfill({ contentType: "text/plain", body: "Yes." }));
  await page.addInitScript(() => {
    const log: unknown[] = [];
    Object.assign(window, { sent: log, va: (type: string, e: unknown) => type === "event" && log.push(e) });
  });
  await page.goto("/?tier=reduced");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "reduced");
});

test("register clicks report where they came from", async ({ page }) => {
  const [popup] = await Promise.all([page.waitForEvent("popup"), page.locator('[data-register="hero"]').click()]);
  await popup.close();
  await expect.poll(() => sent(page)).toContainEqual({ name: "register_click", data: { location: "hero" } });
});

test("opening a FAQ reports its id once", async ({ page }) => {
  const question = page.locator("[data-faq-item] button[aria-expanded]").first();
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await question.click();
  const events = (await sent(page)).filter((e) => e.name === "faq_open");
  expect(events).toEqual([{ name: "faq_open", data: { id: "what-is-nirmaan" } }]);
});

test("chat events carry no message text", async ({ page }) => {
  await page.locator("[data-chat-launcher]").click();
  const panel = page.locator("[data-chat-panel]");
  await panel.getByRole("textbox").fill("my secret question");
  await page.keyboard.press("Enter");
  await panel.getByRole("button", { name: "Yes, helpful" }).click();
  await expect.poll(async () => (await sent(page)).map((e) => e.name)).toEqual(["bot_open", "bot_message", "bot_feedback"]);
  expect(JSON.stringify(await sent(page))).not.toContain("secret");
});
