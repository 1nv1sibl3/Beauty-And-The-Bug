import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [1440, 900],
  [1366, 768],
  [360, 740],
  [375, 812],
  [1200, 800],
  [390, 844],
  [768, 1024],
  [320, 650],
  [1024, 768],
  [710, 800],
  [1280, 720],
  [430, 932],
]) {
  test.describe("viewport " + width, () => {
    test.use({ isMobile: width < 600, hasTouch: width < 600 });
    test("layout " + width, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await expect(page.getByText("What’s happening")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.emulateMedia({ reducedMotion: "reduce" });
      if (width === 1440 || width === 1366) {
        const rows = page.locator("article .when");
        for (let i = 0; i < 3; i++)
          await expect(rows.nth(i)).toBeInViewport({ ratio: 1 });
      }
      await page.screenshot({
        path: ".preview/" + width + ".png",
        fullPage: width === 1440,
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    });
  });
}
