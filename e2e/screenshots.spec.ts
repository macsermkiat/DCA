import { test } from "@playwright/test";

for (const [name, hash] of [
  ["intro", "/"],
  ["threshold", "/#/threshold"],
  ["net-benefit", "/#/net-benefit"],
  ["playground", "/#/playground"],
] as const) {
  test(`screenshot ${name}`, async ({ page }) => {
    await page.goto(hash);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
  });
}

test("screenshot playground-mobile (375px)", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/#/playground");
  await page.waitForLoadState("networkidle");
  await page.screenshot({
    path: "test-results/playground-mobile.png",
    fullPage: true,
  });
});
