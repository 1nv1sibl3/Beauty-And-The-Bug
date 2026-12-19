import { test, expect, type Page } from "@playwright/test";
import { fillContact } from "./helpers";

const settle = async (page: Page) =>
  page.evaluate(async () => {
    await Promise.allSettled(document.getAnimations().map((a) => a.finished));
  });
async function dismiss(page: Page, origin: string, interrupt = false) {
  if (!interrupt) await settle(page);
  const before = await page.evaluate(() => scrollY);
  const result = await page.locator("dialog").evaluate(async (element) => {
    const dialog = element as HTMLDialogElement;
    const opacity = () =>
      Number(getComputedStyle(dialog, "::backdrop").opacity);
    const samples = [opacity()];
    dialog.querySelector<HTMLButtonElement>(".close")!.click();
    while (dialog.open && samples.length < 180) {
      samples.push(opacity());
      await new Promise(requestAnimationFrame);
    }
    return samples;
  });
  const frames = result;
  expect(frames.length).toBeGreaterThan(2);
  if (!interrupt) expect(frames[0]).toBe(1);
  for (let i = 1; i < frames.length; i++)
    expect(frames[i], JSON.stringify(frames)).toBeLessThanOrEqual(
      frames[i - 1] + 0.002,
    );
  await expect(page.locator("dialog")).toBeHidden();
  await expect(page.locator(".courier,.inTransit")).toHaveCount(0);
  await expect(page.locator(origin)).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(before);
}

for (const width of [1366, 390]) {
  test.describe("Transitions " + width, () => {
    test.describe.configure({ timeout: 60000 });
    test.use({
      viewport: { width, height: width > 600 ? 768 : 844 },
      hasTouch: width < 600,
      isMobile: width < 600,
      reducedMotion: "no-preference",
    });
    test.beforeEach(async ({ page }) => {
      await page.goto("/");
      await page.waitForSelector(".mine");
      await settle(page);
    });
    test("backdrop never rebounds for all seven posters, including interruptions", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      for (const id of [
        "sound",
        "build",
        "pixel",
        "recruit",
        "mic",
        "kick",
        "flag",
      ]) {
        const sel =
          id === "sound"
            ? ".featured .cover"
            : "[data-event=" + id + "] .cover";
        const button = page.locator(sel);
        await button.evaluate((b) =>
          b
            .closest("section.featured,article")!
            .scrollIntoView({ block: "center" }),
        );
        if (width > 600) await button.hover();
        await button.click();
        await expect(page.locator("dialog")).toHaveAttribute(
          "data-entry",
          "details",
        );
        await expect(page.locator("dialog")).toHaveAttribute(
          "data-arrived",
          "",
        );
        await dismiss(page, sel);
        await button.click();
        await page.waitForTimeout(42);
        await dismiss(page, sel, true);
      }
      expect(errors).toEqual([]);
      expect(
        await page.evaluate(
          () => document.querySelectorAll(".flying,.leaving").length,
        ),
      ).toBe(0);
    });
    test("only the subject travels and meets its destination", async ({
      page,
    }) => {
      const cards = page.locator(".featured,.card");
      await expect(cards).toHaveCount(7);
      for (const card of await cards.all()) {
        await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
        const delta = await card.evaluate(async (el) => {
          const rect = (node: Element) => {
            const { x, y, width, height } = node.getBoundingClientRect();
            return [x, y, width, height];
          };
          const subject = (node: Element) =>
            node.querySelector("[data-subject]")!;
          const original = rect(el);
          const trigger = el.querySelector<HTMLButtonElement>(".cover")!;
          trigger.focus({ preventScroll: true });
          trigger.click();
          await new Promise(requestAnimationFrame);
          const layer = document.querySelector(".courier")!;
          const target = subject(document.querySelector("dialog .artSlot")!);
          if (
            !layer ||
            [subject(el), target].some(
              (node) => getComputedStyle(node).visibility !== "hidden",
            )
          )
            throw Error("Expected a single moving illustration");
          const animations = layer.getAnimations({ subtree: true });
          for (const animation of animations) animation.finish();
          const end = rect(subject(layer));
          const destination = rect(target);
          const now = rect(el);
          return Math.max(
            ...end.map((v, i) => Math.abs(v - destination[i])),
            ...original.map((v, i) => Math.abs(v - now[i])),
          );
        });
        expect(delta).toBeLessThan(1);
        await expect(
          page.locator("dialog .artSlot [data-subject]"),
        ).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.locator("dialog")).toBeHidden();
        await expect(card.locator("[data-subject]")).toBeVisible();
      }
    });
    test("native dialog holds focus, scroll and shade through forms, receipts, cancellations and drawer", async ({
      page,
    }) => {
      for (const sel of [".mine", ".settingsButton", ".featured .primary"]) {
        await page.locator(sel).click();
        await dismiss(page, sel);
      }
      await page.locator(".settingsButton").click();
      await settle(page);
      await page.screenshot({ path: ".preview/settings" + width + ".png" });
      await page.mouse.click(6, 6);
      await expect(page.locator(".settingsButton")).toBeFocused();
      for (const id of ["build", "recruit"]) {
        const origin = "[data-event=" + id + "] .cover";
        await page.locator(origin).click();
        await settle(page);
        await page.locator("dialog .primary").click();
        await fillContact(page);
        await expect(page.locator("dialog")).not.toContainText(/demo|sample/i);
        await page.locator("form .primary").click();
        await expect(page.locator("dialog")).toHaveClass("confirm");
        expect(
          await page
            .locator("dialog")
            .evaluate((d) => getComputedStyle(d, "::backdrop").opacity),
        ).toBe("1");
        await dismiss(page, origin);
        const receipt = "[data-event=" + id + "] .registered";
        await page.locator(receipt).click();
        await expect(page.locator("form[inert]")).toHaveCount(0);
        await dismiss(page, receipt);
        await page.locator(receipt).click();
        await page.locator("dialog .secondary").click();
        await dismiss(page, receipt);
      }
    });
    test("Escape mid-flight, immediate reopen, resize and repeated clicks", async ({
      page,
    }) => {
      const card = page.locator("[data-event=build] .cover");
      await card.click();
      await page.keyboard.press("Escape");
      await expect(card).toBeFocused();
      await card.click();
      await page.setViewportSize({ width: width - 12, height: 684 });
      await expect(page.locator(".flying")).toHaveCount(0);
      await page.locator("dialog .primary").click();
      await fillContact(page);
      await page.locator("form .primary").click();
      await page.keyboard.press("Escape");
      await expect(card).toBeFocused();
      await page.reload();
      await expect(page.locator(".mine b")).toHaveText("1");
      await page.locator("[data-event=build] .registered").click();
      await expect(page.locator(".ticketPass")).toContainText("Aarav Sharma");
    });
  });
}
test("preferences, keyboard, sound and motion persist independently", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) return original.apply(this, args);
      const peak = this.buffer!.getChannelData(0).reduce(
        (p, s) => Math.max(p, Math.abs(s)),
        0,
      );
      document.body.dataset.peak = String(peak);
      document.body.dataset.cues = String(
        1 + Number(document.body.dataset.cues || 0),
      );
      original.apply(this, args);
    };
  });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/");
  const app = page.locator(".app"),
    cues = () => page.locator("body").getAttribute("data-cues");
  await expect(app).toHaveClass(/dark reduced/);
  await page.locator("input[aria-label^=Search]").fill("club");
  expect(await cues()).toBeNull();
  await page.locator(".settingsButton").click();
  await expect(page.locator(".close")).toBeFocused();
  expect(await cues()).toBe("1");
  await page.keyboard.press("Tab");
  await expect(
    page
      .getByRole("group", { name: "Appearance" })
      .getByRole("radio", { name: "System" }),
  ).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(app).not.toHaveClass(/dark/);
  await page.getByRole("slider").fill("42");
  await page.getByText("Full", { exact: true }).click();
  await expect(app).not.toHaveClass(/reduced/);
  await page.getByText("Preview").click();
  const peak = Number(await page.locator("body").getAttribute("data-peak"));
  expect(peak).toBeGreaterThan(0.01);
  expect(peak).toBeLessThan(1);
  await page.getByRole("switch").click();
  const count = await cues();
  await page.getByText("Reduced", { exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".settingsButton")).toBeFocused();
  expect(await cues()).toBe(count);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(app).toHaveClass(/reduced/);
  await page.locator(".settingsButton").click();
  await expect(page.getByRole("slider")).toHaveValue("42");
  await expect(page.getByRole("switch")).not.toBeChecked();
  expect(await cues()).toBeNull();
  await page.keyboard.press("Escape");
  await page.locator(".sound").click();
  expect(await cues()).toBe("1");
  await page.locator("[data-event=build] .cover").click();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
test("sound API unavailable never blocks interaction", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "AudioContext", { value: undefined }),
  );
  await page.goto("/");
  await page.locator(".featured .secondary").click();
  await expect(page.locator(".mine b")).toHaveText("1");
  await page.locator(".mine").click();
  await expect(page.locator("dialog")).toContainText("Soundcheck");
});

test("small and breakpoint viewports keep preferences and submit actions reachable", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".featured .secondary").click();
  for (const [width, height] of [
    [320, 180],
    [360, 225],
    [382, 740],
    [383, 740],
    [410, 780],
    [411, 780],
    [650, 375],
    [651, 375],
    [760, 600],
    [761, 600],
    [930, 700],
    [931, 700],
    [1190, 760],
    [1191, 760],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".mine b")).toHaveText("1");
    const checks = await page.evaluate(() => {
      const nav = Array.from(
        document.querySelectorAll<HTMLElement>(
          ".nav .home,.nav .campus,.discoverLink,.mine,.utilities",
        ),
      )
        .filter((n) => n.offsetWidth > 0)
        .map((n) => n.getBoundingClientRect());
      return {
        width: document.documentElement.scrollWidth,
        overlap: nav.some((r, i) => i && nav[i - 1].right > r.left + 1),
      };
    });
    expect(checks, String(width)).toEqual({ width, overlap: false });
    await page.locator(".settingsButton").click();
    await expect(page.getByRole("slider")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.locator(".featured .primary").click();
    await fillContact(page);
    await page.locator("form .primary").click();
    await expect(page.locator(".ticketPass")).toBeVisible();
    await page.getByRole("button", { name: "Done", exact: true }).click();
    await page.locator(".featured .primary").click();
    await page.getByText("Cancel registration", { exact: true }).click();
    await page.getByText("Yes, cancel").click();
    await expect(page.locator("dialog")).toBeHidden();
  }
});
