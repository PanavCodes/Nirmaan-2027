import { expect, test } from "@playwright/test";

const pre = "[data-preloader]";

test.describe("preloader", () => {
  test("plays once per session, never blocks, then hands over to the hero", async ({ page }) => {
    await page.goto("/?tier=full", { waitUntil: "commit" });
    await expect(page.locator("html")).toHaveAttribute("data-boot", /1|done/);
    // Decorative overlay: the hero is underneath and clickable meanwhile.
    await expect(page.locator(pre)).toHaveCSS("pointer-events", "none");
    // CSS-timed from first paint (1.15s of animation; headless hydration can stall frames).
    await expect(page.locator(pre)).toBeHidden({ timeout: 4000 });
    await expect(page.locator("html")).toHaveAttribute("data-boot", "done");
    await expect(page.locator("[data-hero-title]")).toHaveAttribute("data-intro", "done", { timeout: 6000 });
    expect(await page.evaluate(() => sessionStorage.getItem("nirmaanBooted"))).toBe("1");
    await page.reload();
    await expect(page.locator("html")).not.toHaveAttribute("data-boot", /.*/);
    await expect(page.locator(pre)).toBeHidden();
  });

  test("skipped on the reduced tier and on deep links", async ({ page }) => {
    await page.goto("/?tier=reduced");
    await expect(page.locator("html")).not.toHaveAttribute("data-boot", /.*/);
    await expect(page.locator(pre)).toBeHidden();
    await page.goto("/?tier=full#faq");
    await expect(page.locator("html")).not.toHaveAttribute("data-boot", /.*/);
  });
});

test.describe("custom cursor", () => {
  test("desktop full: ring follows, corners select a button, + over the hero canvas", async ({ page, isMobile }) => {
    test.skip(isMobile, "fine pointer only");
    await page.addInitScript(() => sessionStorage.setItem("nirmaanBooted", "1"));
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect(page.locator("html")).toHaveAttribute("data-staged");
    const cursor = page.locator("[data-cursor]");
    // Empty canvas area right of the hero copy.
    await page.mouse.move(1280, 440);
    await page.mouse.move(1300, 450);
    await expect(cursor).toBeVisible();
    await expect(page.locator("[data-cursor-plus]")).toHaveCSS("opacity", "1");

    const btn = page.locator("header").getByRole("link", { name: "Ask NirmaanBot" });
    const box = await btn.boundingBox();
    if (!box) throw new Error("no button box");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
    const corner = page.locator("[data-cursor-corner]").first();
    await expect(corner).toHaveCSS("opacity", "1");
    await expect
      .poll(async () => {
        const c = await corner.boundingBox();
        return c ? Math.round(Math.abs(c.x - (box.x - 6))) : 99;
      })
      .toBeLessThan(3);
  });

  test("touch devices get no cursor", async ({ page, isMobile }) => {
    test.skip(!isMobile, "touch only");
    await page.goto("/?tier=full");
    await page.mouse.move(100, 300);
    await expect(page.locator("[data-cursor]")).toBeHidden();
  });
});

test.describe("section seams", () => {
  test("full: ink↔paper boundaries get an unroll band that clears once scrolled in", async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem("nirmaanBooted", "1"));
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect(page.locator("html")).toHaveAttribute("data-staged");
    const seams = page.locator("main section > [data-seam]");
    // ticker→brief, brief→problems, pipeline→prizes, eligibility→partners, venue→faq, faq→register.
    await expect(seams).toHaveCount(6);
    await expect(page.locator("#faq > [data-seam]")).toHaveCSS("clip-path", "inset(0%)");
    // Half-way through the 20% range the band is half unrolled.
    await page.evaluate(() => {
      const faq = document.getElementById("faq");
      if (faq) window.scrollTo(0, faq.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.9);
    });
    await expect(page.locator("#faq > [data-seam]")).toHaveCSS("clip-path", /inset\(0% 0% (4\d|5\d)(\.\d+)?%\)/);
    // Nothing anchors to <main>: the hero's top is never covered.
    await expect(page.locator("main > [data-seam]")).toHaveCount(0);
    await page.locator("#faq-title").scrollIntoViewIfNeeded();
    await expect(page.locator("#faq > [data-seam]")).toHaveCSS("clip-path", "inset(0% 0% 100%)");
  });

  test("reduced: no bands", async ({ page }) => {
    await page.goto("/?tier=reduced");
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("[data-seam]")).toHaveCount(0);
  });
});

test.describe("mobile register pill", () => {
  test("shows between the hero and the final CTA, never on desktop", async ({ page, isMobile }) => {
    await page.addInitScript(() => sessionStorage.setItem("nirmaanBooted", "1"));
    await page.goto("/?tier=full");
    const pill = page.locator("[data-register-pill]");
    if (!isMobile) {
      await expect(pill).toBeHidden();
      return;
    }
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect(page.locator("html")).toHaveAttribute("data-staged");
    await expect(pill).toBeHidden();
    await expect(pill).not.toContainText(/\d/); // no registration countdown (D-032)
    await page.locator("#problems").scrollIntoViewIfNeeded();
    await expect(pill).toBeVisible();
    await expect(pill).toHaveAttribute("target", "_blank");
    await page.locator("#register-title").scrollIntoViewIfNeeded();
    await expect(pill).toBeHidden();
  });
});
