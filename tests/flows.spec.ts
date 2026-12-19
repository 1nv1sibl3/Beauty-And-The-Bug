import { fillContact } from "./helpers";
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
        ["Cultural", 1],
        ["Sports", 1],
        ["Design", 1],
      ] as const) {
        await page.getByRole("button", { name: tab, exact: true }).click();
        await expect(cards).toHaveCount(count);
        if (tab === "Cultural")
          await expect(
            page.getByRole("button", { name: /Featured match/ }),
          ).toBeVisible();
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
      for (const q of ["cafe", "gdg"]) {
        await search.fill(q);
        await expect(cards).toHaveCount(1);
      }
      await search.fill("Soundcheck");
      await expect(cards).toHaveCount(0);
      const featureMatch = page.getByRole("button", { name: /Featured match/ });
      await featureMatch.click();
      await expect(page.getByRole("dialog")).toContainText("Open Air Theatre");
      await page.keyboard.press("Escape");
      await expect(featureMatch).toBeFocused();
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
      await expect(dialog).toContainText("Register for Build with AI");
      await button("Confirm registration").click();
      await expect(dialog.getByRole("alert")).toHaveCount(2);
      await page.getByLabel("Full name").fill("  ");
      await page.getByLabel("Email address").fill("student@");
      await button("Confirm registration").click();
      await expect(dialog.getByRole("alert")).toHaveCount(2);
      await button("Back").click();
      await expect(dialog).toContainText("68 registered");
      await expect(dialog).toContainText("12 spots left");
      await dialog
        .getByRole("button", { name: "Register", exact: true })
        .click();
      await fillContact(page);
      await expect(page.getByLabel("Full name")).toHaveValue("Aarav Sharma");
      await page.screenshot({ path: ".preview/form" + width + ".png" });
      await button("Confirm registration").click();
      await expect(dialog).toContainText("You’re in, Aarav!");
      await expect(dialog).toContainText("Aarav Sharma");
      await expect(dialog).not.toContainText("@");
      expect(
        await page.evaluate(() => JSON.stringify(localStorage)),
      ).not.toContain("@example.com");
      const id = await dialog.locator(".passStub b").innerText();
      await page.screenshot({ path: ".preview/pass" + width + ".png" });
      const download = page.waitForEvent("download", { timeout: 6000 });
      await button("Download pass").click();
      await (await download).saveAs(".preview/download" + width + ".png");
      await button("View My Events").click();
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
      await expect(dialog).toContainText("Aarav Sharma");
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
    test("apply from Recruitment, persist, withdraw and keep interest", async ({
      page,
    }) => {
      const btn = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const dialog = page.getByRole("dialog");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await btn("Tech").click();
      await expect(btn("Drone Club Recruitment")).toBeVisible();
      await btn("Recruitment").click();
      await expect(page.getByRole("article")).toHaveCount(1);
      const search = page.getByRole("textbox");
      await search.fill("COMPUTER vision");
      await expect(btn("Drone Club Recruitment")).toBeVisible();
      await btn("Clear search").click();
      await btn("Interested in Drone Club Recruitment").click();
      await btn("Drone Club Recruitment").click();
      await expect(dialog).toContainText("32 applications");
      await page.screenshot({ path: ".preview/recruit" + width + ".png" });
      await btn("Apply now").click();
      await btn("Submit application").click();
      await expect(dialog.getByRole("alert")).toHaveCount(4);
      await fillContact(page);
      await page
        .getByLabel("Preferred domain")
        .selectOption({ label: "Flight Operations" });
      await page.screenshot({ path: ".preview/apply" + width + ".png" });
      await btn("Submit application").click();
      await expect(dialog).toContainText("Application saved");
      await expect(dialog).toContainText("Flight Operations");
      await expect(dialog).not.toContainText("Download pass");
      await page.screenshot({ path: ".preview/applied" + width + ".png" });
      const ref = await dialog.getByText(/^DC-/).innerText();
      await btn("Done").click();
      await expect(page.getByRole("article")).toContainText("33 applications");
      await expect(page.locator(".mine b")).toHaveText("1");
      await page.reload();
      await page.locator(".mine").click();
      await dialog.getByText("View application").click();
      await expect(dialog).toContainText(ref);
      await btn("Withdraw application").click();
      await btn("Keep application").click();
      await btn("Withdraw application").click();
      await btn("Yes, withdraw").click();
      await expect(dialog).not.toBeVisible();
      await expect(btn("Interested in Drone Club Recruitment")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.locator("[data-event=recruit]")).toContainText(
        "32 applications",
      );
    });
    test("featured pass and theme persist", async ({ page }) => {
      await page.getByRole("button", { name: "Settings" }).click();
      await page.getByText("Dark", { exact: true }).click();
      await page.reload();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(page.locator(".app")).toHaveClass(/dark/);
      await page.screenshot({ path: ".preview/dark" + width + ".png" });
      await page
        .getByRole("button", { name: "Interested in Pixel Perfect" })
        .click();
      await page.getByRole("button", { name: "Register", exact: true }).click();
      await expect(page.getByRole("dialog")).toContainText("Soundcheck");
      await fillContact(page);
      await page.getByText("Confirm registration").click();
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
