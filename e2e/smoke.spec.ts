import { test, expect } from "@playwright/test";

// These run against the REAL built + previewed site (see playwright.config.ts),
// so they exercise deploy-shaped behaviour, not a dev-only illusion.

test("home loads with brand and hero heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Decision Curve Analysis/i })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("skip link is the first focusable element", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.textContent);
  expect(focused).toMatch(/skip to content/i);
});

test("navigating to a section moves focus to its <h1>", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Threshold/ }).first().click();
  await expect(page).toHaveURL(/#\/threshold$/);
  // Focus is moved by a post-render effect; poll until it settles on the <h1>.
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.tagName))
    .toBe("H1");
  await expect(page.getByRole("heading", { level: 1, name: /Threshold probability/i })).toBeVisible();
});

test("deep-link refresh on the playground does not 404", async ({ page }) => {
  // Simulate a user pasting / refreshing a deep link. With HashRouter the server
  // only ever sees "/", so a static host (GitHub Pages) cannot 404 the app route.
  const resp = await page.goto("/#/playground");
  expect(resp?.status()).toBeLessThan(400);
  await expect(
    page.getByRole("heading", { level: 1, name: /Decision-curve playground/i }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: /Decision-curve playground/i }),
  ).toBeVisible();
});

test("unknown route renders the not-found page", async ({ page }) => {
  await page.goto("/#/this-route-does-not-exist");
  await expect(page.getByRole("heading", { level: 1, name: /Page not found/i })).toBeVisible();
});
