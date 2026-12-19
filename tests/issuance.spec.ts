import { expect, test } from "@playwright/test";
import { fillContact } from "./helpers";

for (const application of [false, true]) {
  const id = application ? "recruit" : "build";
  test("issue, skip, reopen and shred " + id, async ({ page }) => {
    await page.setViewportSize(
      application ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    );
    const origin = page.locator("[data-event=" + id + "]");
    const dialog = page.locator("dialog");
    const label = application ? "APPLICATION RECEIVED" : "REGISTERED";
    const reference = dialog.locator(
      application ? ".reference" : ".passStub b",
    );
    const button = (name: string) =>
      dialog.getByRole("button", { name, exact: true });
    await page.goto("/");
    await origin.locator(".cover").click();
    await dialog.locator(".primary").click();
    await fillContact(page);
    await dialog.locator("form .primary").click();
    await expect(dialog.locator(".dispenser")).toHaveCount(1);
    const ref = (await reference.textContent())!.trim();
    const saved = () =>
      page.evaluate(() => localStorage.getItem("afterclass.saved"));
    expect(await saved()).toContain(ref);
    await button("Skip").click();
    await expect(dialog.locator(".imprint")).toHaveAccessibleName(label);
    await expect(dialog.locator(".imprint")).toBeVisible();
    await expect(dialog.locator(".dispenser,.stampTool,form")).toHaveCount(0);
    await button("Done").click();
    await page.reload();
    await origin.locator(".registered").click();
    await expect(reference).toHaveText(ref);
    await expect(dialog.locator(".dispenser,.stampTool")).toHaveCount(0);
    await button(
      application ? "Withdraw application" : "Cancel registration",
    ).click();
    await button(application ? "Yes, withdraw" : "Yes, cancel").click();
    await expect(dialog.locator(".ribbon")).toHaveCount(13);
    expect(await saved()).not.toContain(ref);
    await button("Skip").click();
    await expect(dialog).toBeHidden();
    await page.reload();
    await expect(origin.locator(".cover")).toBeVisible();
    await expect(origin.locator(".registered")).toHaveCount(0);
  });
}
