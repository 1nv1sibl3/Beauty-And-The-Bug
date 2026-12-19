import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [1366, 768],
  [375, 812],
]) {
  test.describe("Campus hub " + width, () => {
    test.use({
      viewport: { width, height },
      hasTouch: width < 500,
      isMobile: width < 500,
    });
    test.beforeEach(async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("article")).toHaveCount(6);
      await page.evaluate(() => document.fonts.ready);
    });
    test("filter, combine search, recover, find the feature and use keyboard", async ({
      page,
    }) => {
      const cards = page.getByRole("article");
      for (const [tab, count] of [
        ["Tech", 3],
        ["Cultural", 2],
        ["Sports", 1],
        ["Design", 1],
      ] as const) {
        await page.getByRole("button", { name: tab, exact: true }).click();
        await expect(cards).toHaveCount(count);
      }
      await page.keyboard.press("/");
      const search = page.getByRole("textbox");
      await expect(search).toBeFocused();
      await search.fill("music");
      await expect(page.getByText("No events found")).toBeVisible();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.screenshot({ path: ".preview/empty" + width + ".png" });
      await page.getByText("Clear filters").click();
      await expect(cards).toHaveCount(6);
      for (const q of ["cafe", "gdg", "Soundcheck"]) {
        await search.fill(q);
        await expect(cards).toHaveCount(1);
      }
      await cards
        .getByRole("button", { name: "Soundcheck", exact: true })
        .click();
      await expect(page.getByRole("dialog")).toContainText("Open Air Theatre");
      await page.keyboard.press("Escape");
      await expect(
        cards.getByRole("button", { name: "Soundcheck", exact: true }),
      ).toBeFocused();
      await search.focus();
      await page.keyboard.press("Escape");
      await expect(cards).toHaveCount(6);
    });
    test("save, register, download, reopen, cancel and remove", async ({
      page,
    }) => {
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const dialog = page.getByRole("dialog");
      await button("My Events").click();
      await expect(dialog).toContainText("No events saved");
      await button("Close").click();
      await button("Interested in Build with AI").click();
      await expect(dialog).not.toBeVisible();
      await button("Build with AI").click();
      await expect(dialog).toContainText("125 interested");
      await expect(dialog).toContainText("12 spots left");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.screenshot({ path: ".preview/details" + width + ".png" });
      await dialog
        .getByRole("button", { name: "Register", exact: true })
        .click();
      await expect(dialog).toContainText("You’re in!");
      const id = await dialog.locator(".passStub b").innerText();
      await page.screenshot({ path: ".preview/pass" + width + ".png" });
      const download = page.waitForEvent("download", { timeout: 6000 });
      await button("Download pass").click();
      await (await download).saveAs(".preview/download" + width + ".png");
      await button("My Events").click();
      await expect(dialog).toContainText("View pass");
      await button("Close").click();
      await page.reload();
      await button("Build with AI").click();
      await expect(dialog).toContainText("69 registered");
      await expect(dialog).toContainText("11 spots left");
      await dialog
        .getByRole("button", { name: "View pass", exact: true })
        .click();
      await expect(dialog).toContainText(id);
      await button("Cancel registration").click();
      await button("Keep pass").click();
      await expect(dialog).toContainText(id);
      await button("Cancel registration").click();
      await button("Yes, cancel").click();
      await expect(dialog).not.toBeVisible();
      await expect(page.getByRole("article").first()).toContainText(
        "68 registered",
      );
      await expect(button("Interested in Build with AI")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await button("Interested in Build with AI").click();
      await expect(button("My Events")).toBeVisible();
    });
    test("featured pass and theme persist", async ({ page }) => {
      await page.getByRole("button", { name: "Use dark theme" }).click();
      await page.reload();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(page.getByLabel("Use light theme")).toBeVisible();
      await page.screenshot({ path: ".preview/dark" + width + ".png" });
      await page
        .getByRole("button", { name: "Interested in Pixel Perfect" })
        .click();
      await page.getByRole("button", { name: "Register", exact: true }).click();
      await expect(page.getByRole("dialog")).toContainText("Soundcheck");
      const download = page.waitForEvent("download", { timeout: 6000 });
      await page.getByRole("button", { name: "Download pass" }).click();
      await (await download).saveAs(".preview/music" + width + ".png");
      await page.getByText("Done").click();
      await page.getByRole("button", { name: /My Events/ }).click();
      await expect(page.getByRole("dialog")).toContainText("Pixel Perfect");
      await page.screenshot({ path: ".preview/saved" + width + ".png" });
      await page
        .getByRole("dialog")
        .getByRole("button", { name: /Soundcheck/ })
        .click();
      await expect(page.getByRole("dialog")).toContainText("Your event pass");
    });
  });
}
