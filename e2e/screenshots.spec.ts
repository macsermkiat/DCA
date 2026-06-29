import { test } from "@playwright/test";

for (const [name, hash] of [
  ["intro", "/"],
  ["threshold", "/#/threshold"],
  ["net-benefit", "/#/net-benefit"],
] as const) {
  test(`screenshot ${name}`, async ({ page }) => {
    await page.goto(hash);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
  });
}
