import { expect, test, type Page } from "@playwright/test";

const count = "#about [data-steps-count]";
const node = "#about [data-brief-node]";

/** Every strike fully drawn: DrawSVG leaves no dash, or one covering the path. */
const allStruck = (page: Page) =>
  page.locator("#about [data-strike]").evaluateAll((paths) =>
    paths.every((p) => {
      const dash = getComputedStyle(p).strokeDasharray;
      if (dash === "none") return true;
      return parseFloat(dash) >= (p as SVGPathElement).getTotalLength() - 0.5;
    }),
  );

test("reduced: end state — all struck, counter 0, node shown", async ({ page }) => {
  await page.goto("/?tier=reduced");
  await expect(page.locator(count)).toHaveText("0");
  await expect(page.locator(node)).toBeVisible();
  expect(await allStruck(page)).toBe(true);
  await expect(page.locator("#about [data-step]")).toHaveCount(10);
  await expect(page.locator("#about [data-step]").first()).toHaveCSS("opacity", "1");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("shows the end state", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(count)).toHaveText("0");
    await expect(page.locator(node)).toBeVisible();
  });
});

test("full desktop: pinned scrub strikes the list, then collapses into the node", async ({ page, isMobile }) => {
  test.skip(isMobile, "pinned variant is desktop only");
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await expect(page.locator(count)).toHaveText("10");
  await expect(page.locator(node)).toBeHidden();

  const spacer = page.locator(".pin-spacer:has(> #about)");
  await expect(spacer).toHaveCount(1);
  const m = await spacer.evaluate((el) => ({
    top: el.getBoundingClientRect().top + scrollY,
    height: el.getBoundingClientRect().height,
    section: (el.firstElementChild as HTMLElement).offsetHeight,
    vh: innerHeight,
  }));
  const scrollTo = (y: number) => page.evaluate((y) => window.scrollTo(0, y), y);
  const sectionTop = () => page.locator("#about").evaluate((el) => Math.round(el.getBoundingClientRect().top));

  // The pin starts between spacer top and spacer top + (section − viewport),
  // and lasts 150vh, so both of these points are inside it.
  const inPin = m.top + Math.max(0, m.section - m.vh) + 20;
  // Pin state lands a few frames after the jump (later under load): read the
  // section's position once it has settled, then check it holds.
  const settled = async () => {
    let prev = NaN;
    await expect
      .poll(async () => {
        const now = await sectionTop();
        const same = now === prev;
        prev = now;
        return same;
      }, { intervals: [100] })
      .toBe(true);
    return prev;
  };
  await scrollTo(inPin);
  const pinnedAt = await settled();
  await scrollTo(inPin + m.vh * 0.5);
  expect(await settled()).toBe(pinnedAt);

  await scrollTo(m.top + m.height); // past the pin
  await expect(page.locator(count)).toHaveText("0");
  await expect(page.locator(node)).toBeVisible();
  await expect(page.locator("#about [data-brief-copy]")).toHaveCSS("opacity", "1");
  await expect.poll(() => allStruck(page)).toBe(true);

  // Scrubbing back up restores the list (reversible).
  await scrollTo(0);
  await expect(page.locator(count)).toHaveText("10");
  await expect(page.locator(node)).toBeHidden();
});


test("mobile: no pin; steps strike as they enter, then the list collapses", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile variant");
  await page.goto("/?tier=full");
  await expect(page.locator(".pin-spacer:has(> #about)")).toHaveCount(0);
  await expect(page.locator(count)).toHaveText("10");
  // Card bottom at 60% of the viewport: every step is past the 80% trigger line.
  await page.locator("#about [data-brief-card]").evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().bottom - innerHeight * 0.6),
  );
  await expect(page.locator(count)).toHaveText("0");
  await expect(page.locator(node)).toBeVisible();
});
