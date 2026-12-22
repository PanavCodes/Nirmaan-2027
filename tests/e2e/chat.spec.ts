import { expect, test, type Page } from "@playwright/test";
import { content } from "@/content";

/*
 * T-28. The API is answered by the browser context here (the route itself is
 * covered by tests/unit/chat.test.ts), so no key or network is needed.
 */
const { bot } = content.copy;
const panel = "[data-chat-panel]";
const launcher = "[data-chat-launcher]";
const reply = `${panel} [data-chat-role="assistant"]`;

const answer = (page: Page, body: string) =>
  page.route("**/api/chat", (route) => route.fulfill({ contentType: "text/plain; charset=utf-8", body }));

async function openChat(page: Page) {
  await page.goto("/?tier=reduced");
  await page.locator(launcher).click();
  await expect(page.locator(panel)).toBeVisible();
}

async function ask(page: Page, question: string) {
  await page.getByRole("textbox", { name: bot.placeholder }).fill(question);
  await page.keyboard.press("Enter");
}

test("the panel's code loads only when it's wanted", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator(launcher)).toBeVisible();
  await page.waitForLoadState("networkidle");
  const scripts = () => page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.includes("/_next/static/chunks/")).length);
  const before = await scripts();
  await page.locator(launcher).focus();
  await expect.poll(scripts).toBeGreaterThan(before);
});

test("opens with suggestions, answers a chip and announces the reply", async ({ page }) => {
  await answer(page, "The finale is on **30 Jan 2027** at MPSTME.\n\n- Bring your team\n- [Register](https://unstop.com/x)");
  await openChat(page);
  for (const chip of bot.chips) await expect(page.locator(panel).getByRole("button", { name: chip })).toBeVisible();
  await page.locator(panel).getByRole("button", { name: bot.chips[3] }).click();

  await expect(page.locator(`${panel} [data-chat-role="user"]`)).toContainText(bot.chips[3]);
  await expect(page.locator(reply).locator("strong")).toHaveText("30 Jan 2027");
  await expect(page.locator(reply).locator("ul li")).toHaveCount(2);
  const link = page.locator(reply).getByRole("link", { name: /Register/ });
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expect(page.locator(`${panel} [aria-live="polite"]`)).toContainText("The finale is on 30 Jan 2027 at MPSTME.");
  await expect(page.locator(panel).getByRole("button", { name: bot.chips[0] })).toHaveCount(0);
});

test("never turns a reply into markup or unsafe links", async ({ page }) => {
  await answer(page, '<img src=x onerror="window.hacked=1"> [click](javascript:window.hacked=1)');
  await openChat(page);
  await ask(page, "hello");
  await expect(page.locator(reply)).toContainText("<img src=x");
  await expect(page.locator(reply).locator("img, a")).toHaveCount(0);
  expect(await page.evaluate(() => "hacked" in window)).toBe(false);
});

test("shows tokens as they arrive", async ({ page }) => {
  await page.addInitScript(() => {
    const real = window.fetch;
    window.fetch = (input, init) => {
      if (!String(input).includes("/api/chat")) return real(input, init);
      const encoder = new TextEncoder();
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          Object.assign(window, {
            push: (text: string) => controller.enqueue(encoder.encode(text)),
            finish: () => controller.close(),
          });
        },
      });
      return Promise.resolve(new Response(body));
    };
  });
  const call = (name: "push" | "finish", text = "") =>
    page.evaluate(([n, t]) => (window as unknown as Record<string, (t: string) => void>)[n](t), [name, text] as const);

  await openChat(page);
  await ask(page, "When is Round 1?");
  await expect(page.locator(`${panel} [data-chat-typing]`)).toBeVisible();
  await call("push", "Round 1 opens");
  await expect(page.locator(reply)).toContainText("Round 1 opens");
  await expect(page.locator(`${panel} [data-chat-typing]`)).toHaveCount(0);
  await expect(page.getByRole("button", { name: bot.helpfulYes })).toHaveCount(0);
  await call("push", " on 1 Jan 2027.");
  await expect(page.locator(reply)).toContainText("Round 1 opens on 1 Jan 2027.");
  await call("finish");
  await page.getByRole("button", { name: bot.helpfulYes }).click();
  await expect(page.getByRole("button", { name: bot.helpfulYes })).toHaveAttribute("aria-pressed", "true");
});

test("keeps the conversation across a reload and sends it as history", async ({ page }) => {
  await answer(page, "Up to 3 people.");
  await openChat(page);
  await ask(page, "How big can a team be?");
  await expect(page.locator(reply)).toContainText("Up to 3 people.");
  await page.reload();
  await page.locator(launcher).click();
  await expect(page.locator(reply)).toContainText("Up to 3 people.");
  const request = page.waitForRequest("**/api/chat");
  await ask(page, "And solo?");
  const body = (await request).postDataJSON() as { messages: { role: string; content: string }[] };
  expect(body.messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
  expect(body.messages.at(-1)?.content).toBe("And solo?");
});

test("429 asks to slow down", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.fulfill({ status: 429, headers: { "Retry-After": "30" }, body: "{}" }));
  await openChat(page);
  await ask(page, "hi");
  await expect(page.locator(reply)).toContainText(bot.rateLimited);
});

for (const [name, fulfil] of [
  ["switched off", (page: Page) => page.route("**/api/chat", (r) => r.fulfill({ status: 503, body: "{}" }))],
  ["offline", (page: Page) => page.route("**/api/chat", (r) => r.abort())],
  ["out of daily questions", (page: Page) => page.route("**/api/chat", (r) => r.fulfill({ status: 429, headers: { "Retry-After": "40000" }, body: "{}" }))],
] as const) {
  test(`${name}: falls back to related FAQs`, async ({ page }) => {
    await fulfil(page);
    await openChat(page);
    await ask(page, "Is there a registration fee?");
    await expect(page.locator(reply)).toContainText(bot.resting);
    await expect(page.locator(`${panel} header`)).not.toContainText(bot.online);
    await expect(page.locator(`${panel} [data-chat-faq]`).first()).toHaveAttribute("data-chat-faq", "registration-fee");
  });
}

test("keyboard: opens, Esc closes, focus returns to the launcher", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await page.locator(launcher).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(panel)).toBeVisible();
  await expect.poll(() => page.evaluate((s) => !!document.activeElement?.closest(s), panel)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator(panel)).toBeHidden();
  await expect(page.locator(launcher)).toBeFocused();
});

test("Ask links open the chat instead of jumping to the FAQ", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  const link = page.locator("#top [data-open-bot]");
  await link.click();
  await expect(page.locator(panel)).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
  await page.locator(panel).getByRole("button", { name: bot.close }).click();
  await expect(link).toBeFocused();
});

test("a problem card's question is sent straight away, with its id", async ({ page }) => {
  await answer(page, "Sure.");
  await page.goto("/?tier=reduced");
  await expect(page.locator(launcher)).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-tier", "reduced");
  const request = page.waitForRequest("**/api/chat");
  const prefill = bot.psPrefill.replace("{id}", "PS-01");
  // The open event has a listener only once hydrated: repeat until it lands.
  await expect(async () => {
    if (!(await page.locator(panel).isVisible())) {
      await page.evaluate((p) => window.dispatchEvent(new CustomEvent("nirmaanbot:open", { detail: { prefill: p } })), prefill);
    }
    await expect(page.locator(panel)).toBeVisible({ timeout: 1000 });
  }).toPass();
  expect((await request).postDataJSON()).toMatchObject({ context: { psId: "PS-01" }, messages: [{ content: prefill }] });
  await expect(page.locator(reply)).toHaveCount(1);
});

test("mobile: full-screen sheet, page locked, register pill hidden", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile sheet");
  await openChat(page);
  const box = await page.locator(panel).boundingBox();
  const size = page.viewportSize();
  expect(box).toMatchObject({ x: 0, y: 0, width: size?.width, height: size?.height });
  await expect(page.locator(panel)).toHaveAttribute("aria-modal", "true");
  await expect(page.locator("[data-register-pill]")).toBeHidden();
  await expect(page.getByRole("textbox", { name: bot.placeholder })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");
  // Tab stays inside the sheet.
  for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
  expect(await page.evaluate((s) => !!document.activeElement?.closest(s), panel)).toBe(true);
});

test("no JS: no launcher, Ask links go to the FAQ", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(launcher)).toBeHidden();
  await expect(page.locator("#top [data-open-bot]")).toHaveAttribute("href", "#faq");
  await context.close();
});
