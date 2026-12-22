import { expect, test, type Page } from "@playwright/test";

/** Islands mount after hydration; interact once the full-tier scroller is live. */
async function gotoFullTier(page: Page) {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator("html")).toHaveAttribute("data-staged");
}

test.describe("mobile menu", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile only");

  test("opens as a focus-trapped dialog and Esc returns focus", async ({ page }) => {
    await gotoFullTier(page);
    const trigger = page.locator("[data-mobile-menu-trigger]");
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(dialog.getByRole("button")).toBeFocused();
    // Tab past the last link wraps back to the close button.
    for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("link", { name: "FAQ" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("a link closes the menu and scrolls to its section", async ({ page }) => {
    await page.goto("/?tier=reduced");
    await page.locator("[data-mobile-menu-trigger]").click();
    await page.getByRole("dialog").getByRole("link", { name: "Timeline" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL(/#timeline$/);
    await expect(page.locator("#timeline-title")).toBeInViewport();
  });
});

test.describe("desktop nav", () => {
  test.skip(({ isMobile }) => isMobile, "desktop only");

  test("active section link is marked and underlined", async ({ page }) => {
    await gotoFullTier(page);
    await page.locator("[data-site-nav]").getByRole("link", { name: "Prizes", exact: true }).click();
    const prizes = page.locator('[data-nav-link="#prizes"]');
    await expect(prizes).toHaveAttribute("aria-current", "location");
    await expect(page.locator("[data-nav-underline]")).toHaveCSS("opacity", "1");
  });

  test("hides on scroll down, shows on scroll up, solid after 80px", async ({ page }) => {
    await gotoFullTier(page);
    const header = page.locator("[data-site-nav]");
    await expect(header).not.toHaveAttribute("data-scrolled");
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 1200);
    await expect(header).toHaveAttribute("data-scrolled");
    await expect(header).not.toBeInViewport();
    await page.mouse.wheel(0, -300);
    await expect(header).toBeInViewport();
  });

  test("reduced tier never hides the nav", async ({ page }) => {
    await page.goto("/?tier=reduced");
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(300);
    await expect(page.locator("[data-site-nav]")).toBeInViewport();
  });
});
