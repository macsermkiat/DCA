import { test, expect } from "@playwright/test";

test.describe("playground accessibility + behaviour", () => {
  test("threshold slider is fully keyboard-operable", async ({ page }) => {
    await page.goto("/#/playground");
    const slider = page.getByRole("slider", { name: /threshold probability/i });
    await slider.focus();

    // Default is the paper's worked example, 10%.
    await expect(slider).toHaveValue("10");

    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveValue("11");

    await page.keyboard.press("Home");
    await expect(slider).toHaveValue("1");

    await page.keyboard.press("End");
    await expect(slider).toHaveValue("50");

    // State is reflected into the shareable URL.
    await expect(page).toHaveURL(/pt=0?\.5\b/);
  });

  test("chart exposes a view-as-table alternative", async ({ page }) => {
    await page.goto("/#/playground");
    const figure = page.getByRole("figure").first();
    await expect(figure.getByText(/view as data table/i)).toBeVisible();
  });

  test("the 2x2 and net-benefit readout are present", async ({ page }) => {
    await page.goto("/#/playground");
    await expect(page.getByTestId("cm-tp")).toHaveText("65");
    await expect(page.getByTestId("nb-model")).toHaveText("0.044");
  });

  test("capture a playground screenshot", async ({ page }) => {
    await page.goto("/#/playground");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: "test-results/playground.png", fullPage: true });
  });
});
