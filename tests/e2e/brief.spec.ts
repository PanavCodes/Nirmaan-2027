import { expect, test } from "@playwright/test";
import { content } from "@/content";

const steps = content.copy.brief.manualSteps;
const count = "#about [data-steps-count]";
const run = "#about [data-brief-node]";

for (const tier of ["full", "lite", "reduced"] as const) {
  test(`a visitor can tick and untick steps (${tier})`, async ({ page }) => {
    await page.goto(`/?tier=${tier}`);
    await expect(page.locator(count)).toHaveText(String(steps.length));
    const box = page.getByRole("checkbox", { name: steps[3] });
    const strike = page.locator("#about [data-step]").nth(3).locator("path");
    // Clicking the words works too: they are the checkbox's label.
    await page.locator("#about [data-step]").nth(3).getByText(steps[3]).click();
    await expect(box).toBeChecked();
    await expect(page.locator(count)).toHaveText(String(steps.length - 1));
    await expect(strike).toHaveCSS("stroke-dashoffset", "0px");
    await box.press("Space");
    await expect(box).not.toBeChecked();
    await expect(page.locator(count)).toHaveText(String(steps.length));
  });

  test(`the workflow button ticks the rest, and starts over when pressed again (${tier})`, async ({ page }) => {
    await page.goto(`/?tier=${tier}`);
    await expect(page.locator(count)).toHaveText(String(steps.length));
    await page.getByRole("checkbox", { name: steps[0] }).press("Space");
    await page.locator(run).click();
    await expect(page.locator(count)).toHaveText("0");
    await expect(page.locator("#about input:checked")).toHaveCount(steps.length);
    await page.locator(run).click();
    await expect(page.locator("#about input:checked")).not.toHaveCount(steps.length);
  });
}

test("the section isn't pinned and leaves no screen-high gap", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-staged");
  await expect(page.locator(".pin-spacer:has(> #about)")).toHaveCount(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("steps can still be ticked; the button and counter are hidden", async ({ page }) => {
    await page.goto("/");
    const box = page.getByRole("checkbox", { name: steps[1] });
    await page.locator("#about [data-step]").nth(1).getByText(steps[1]).click();
    await expect(box).toBeChecked();
    await expect(page.locator(run)).toBeHidden();
    await expect(page.locator(count)).toBeHidden();
  });
});
