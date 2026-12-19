import { expect, test } from "@playwright/test";

for (const width of [1366, 360]) {
  test(
    "Demo loads on demand and restores focus at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 768 });
      const requests: string[] = [];
      page.on("request", (r) => {
        if (/\.(mp4|png)$/.test(r.url())) requests.push(r.url());
      });
      await page.goto("/");
      const demo = page.getByRole("button", { name: "Demo", exact: true });
      await expect(demo).toBeVisible();
      expect(requests).toHaveLength(0);
      await page.locator(".sound").click();
      await demo.click();
      const viewer = page.getByRole("dialog", { name: "Demo" });
      const video = viewer.locator("video");
      await expect(video).toHaveJSProperty("muted", true);
      await viewer
        .getByRole("button", { name: "Play App walkthrough" })
        .click();
      await expect
        .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
        .toBeGreaterThan(0);
      await viewer.getByRole("button", { name: "Next preview" }).click();
      await expect(video).toHaveAccessibleName("Event pass");
      await viewer
        .getByRole("button", { name: "Screenshots", exact: true })
        .click();
      await expect(video).toHaveCount(0);
      const image = viewer.locator(".demoStage img");
      await expect(image).toHaveAttribute(
        "alt",
        width < 650 ? "Mobile discovery" : "Discover",
      );
      await viewer
        .getByRole("button", { name: "Downloaded pass", exact: true })
        .click();
      await image.evaluate((n) => (n as HTMLImageElement).decode());
      await expect(image).toHaveAttribute("alt", "Downloaded pass");
      await page.keyboard.press("Escape");
      await expect(demo).toBeFocused();
    },
  );
}
