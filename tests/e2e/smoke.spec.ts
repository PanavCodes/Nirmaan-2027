import { expect, test, type Page } from "@playwright/test";
import { content } from "@/content";

const SECTION_IDS = [
  "top",
  "about",
  "problems",
  "timeline",
  "prizes",
  "eligibility",
  "partners",
  "venue",
  "faq",
  "register",
];

/** Collects console errors + uncaught exceptions for the life of the page. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

test("loads with the event name as the only h1", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText(content.copy.hero.titleWord);
});

test("every section is present in PRD order", async ({ page }) => {
  await page.goto("/");
  const ids = await page.locator("main > section[id]").evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(SECTION_IDS);
});

test("every in-page anchor points at an element", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page
    .locator('a[href^="#"]')
    .evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href") ?? ""))]);
  expect(hrefs.length).toBeGreaterThan(5);
  for (const href of hrefs) {
    await expect(page.locator(href), `${href} target`).toHaveCount(1);
  }
});

test("nav link scrolls its section into view", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.locator("[data-mobile-menu-trigger]").click();
  const nav = page.locator(isMobile ? "#mobile-menu" : "[data-site-nav]");
  await nav.getByRole("link", { name: "FAQ", exact: true }).click();
  await expect(page).toHaveURL(/#faq$/);
  await expect(page.locator("#faq-title")).toBeInViewport();
});

for (const tier of ["full", "lite"] as const) {
  // One link per test: scripted jumps back to the top confuse Lenis, which
  // ignores a single scroll event as it stops.
  for (const id of ["about", "prizes", "faq"]) {
    test(`anchor links stop just below the nav (${tier}, #${id})`, async ({ page, isMobile }) => {
      test.skip(isMobile, "same code path; the desktop nav is the simplest way in");
      await page.goto(`/?tier=${tier}`);
      await expect(page.locator("html")).toHaveAttribute("data-staged");
      await page.locator(`[data-nav-link="#${id}"]`).click();
      // Once it stopped at 160px: Lenis's own margin plus ours (B-017).
      await expect
        .poll(() => page.locator(`#${id}`).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 80)))
        .toBeLessThan(2);
    });
  }
}

test("nothing sticks out sideways at in-between widths", async ({ page }) => {
  await page.goto("/?tier=lite");
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  for (const width of [320, 500, 640, 700, 768, 900, 1023]) {
    await page.setViewportSize({ width, height: 800 });
    // Not innerWidth: on a phone that grows along with the overflow and hides it.
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
    const cards = await page.locator("[data-locked-card]").evaluateAll((els) => els.map((el) => (el as HTMLElement).offsetLeft + (el as HTMLElement).offsetWidth - (el.parentElement?.offsetWidth ?? 0)));
    expect(Math.max(...cards), `problem cards at ${width}px`).toBeLessThanOrEqual(1);
  }
});

test("register CTAs open the Unstop page safely in a new tab", async ({ page }) => {
  await page.goto("/");
  const ctas = page.locator("[data-register]");
  expect(await ctas.count()).toBeGreaterThanOrEqual(4);
  for (const cta of await ctas.all()) {
    await expect(cta).toHaveAttribute("href", content.links.register);
    await expect(cta).toHaveAttribute("target", "_blank");
    await expect(cta).toHaveAttribute("rel", /noopener/);
  }
});

test("no console errors on load and full scroll", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/");
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
  });
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe("with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("all content is readable", async ({ page }) => {
    await page.goto("/");
    for (const id of SECTION_IDS) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    await expect(page.locator("html")).toHaveClass(/no-js/);
    const body = page.locator("body");
    await expect(body).toContainText(content.event.tagline);
    await expect(body).toContainText(content.prizes.special[0].title);
    await expect(body).toContainText(content.links.email);
    // Without JS every FAQ answer is shown (CSS no-js), nothing to open.
    await expect(page.locator("[data-faq-item] [role=region] p").first()).toBeVisible();
    await expect(page.locator("[data-faq-item] [role=region] p").last()).toBeVisible();
  });
});

test.describe("smooth scroll", () => {
  test("full tier runs Lenis and anchor links still land + set the hash", async ({ page, isMobile }) => {
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect(page.locator("html")).toHaveAttribute("data-staged");
    if (isMobile) await page.locator("[data-mobile-menu-trigger]").click();
    await page
      .locator(isMobile ? "#mobile-menu" : "[data-site-nav]")
      .getByRole("link", { name: "Prizes", exact: true })
      .click();
    await expect(page).toHaveURL(/#prizes$/);
    await expect(page.locator("#prizes-title")).toBeInViewport();
    // Back to top returns to the hero.
    await page.locator("[data-back-to-top]").click();
    await expect(page.locator("#hero-title")).toBeInViewport();
  });

  for (const tier of ["lite", "reduced"] as const) {
    test(`${tier} tier keeps native scroll`, async ({ page }) => {
      await page.goto(`/?tier=${tier}`);
      await expect(page.locator("html")).toHaveAttribute("data-tier", tier);
      await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
    });
  }
});

test("full tier: node labels run queued → done as their section scrolls in", async ({ page }) => {
  await page.goto("/?tier=full");
  const faqLabel = page.locator('[data-node-label="faq"]');
  await expect(faqLabel).toHaveAttribute("data-node-status", "queued");
  await page.locator("#faq").scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, 200));
  await expect(faqLabel).toHaveAttribute("data-node-status", "done");
});

test("server HTML renders node labels in their final state", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).not.toContain('data-node-status="queued"');
  expect(html.match(/data-node-status="done"/g)?.length).toBe(8);
});
