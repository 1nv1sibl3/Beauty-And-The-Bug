import { fillContact } from "./helpers";
import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const sizes = [
  [1366, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 812],
  [360, 740],
  [320, 650],
];
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function start(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("article")).toHaveCount(6);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(document.getAnimations().map((a) => a.finished));
  });
}

for (const [width, height] of sizes) {
  test.describe("Registration " + width, () => {
    test.use({
      viewport: { width, height },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    test("motion, rapid switching, form reuse, double submit and short keyboard viewport", async ({
      page,
    }) => {
      const issues: string[] = [];
      page.on("pageerror", (e) => issues.push(e.message));
      page.on("console", (m) => {
        if (["warning", "error"].includes(m.type())) issues.push(m.text());
      });
      await start(page);
      const dialog = page.getByRole("dialog");
      const btn = (name: string) => button(page, name);
      const controls = page.locator(".filters");
      await page.evaluate(() => scrollTo(0, 120));
      const before = await controls.boundingBox();
      const original = await page.locator("article").first().elementHandle();
      const results = await controls.evaluate(async (el) => {
        const labels = [
          "Tech",
          "Design",
          "Cultural",
          "Recruitment",
          "Sports",
          "All",
        ];
        const nodes = Array.from(el.querySelectorAll("button"));
        const original = nodes.map((b) => b.getBoundingClientRect());
        const movement: number[] = [];
        for (let i = 0; i < 12; i++) {
          nodes.find((n) => n.textContent === labels[i % 6])!.click();
          await new Promise(requestAnimationFrame);
          nodes.forEach((b, j) => {
            const r = b.getBoundingClientRect();
            movement.push(
              Math.abs(r.y - original[j].y),
              Math.abs(r.x - original[j].x),
            );
          });
        }
        return Math.max(...movement);
      });
      expect(results).toBeLessThan(1);
      expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
      expect((await controls.boundingBox())!.y).toBe(before!.y);
      expect(await page.evaluate(() => scrollY)).toBe(120);
      await page.keyboard.press("/");
      const input = page.getByRole("textbox");
      await input.pressSequentially("gdg");
      await expect(input).toBeFocused();
      await expect(page.getByRole("article")).toHaveCount(1);
      await input.press("Escape");
      await btn("Register").click();
      await expect(dialog).toContainText("Register for Soundcheck");
      await fillContact(page);
      await btn("Close").click();
      await expect(dialog).not.toBeVisible();
      await expect(btn("My Events")).toBeVisible();
      await btn("Build with AI").click();
      await expect(dialog).toContainText("68 registered");
      await dialog.getByText("Register", { exact: true }).click();
      await expect(page.getByLabel("Full name")).toHaveValue("Aarav Sharma");
      await expect(page.getByLabel("Email address")).toHaveValue(
        "aarav@example.com",
      );
      await page.setViewportSize({ width, height: 385 });
      await page.getByLabel("Email address").focus();
      await expect(page.getByLabel("Email address")).toBeInViewport({
        ratio: 0.9,
      });
      await expect(btn("Confirm registration")).toBeInViewport({ ratio: 1 });
      await page.setViewportSize({ width, height });
      await dialog.locator("form").evaluate((form) => {
        (form as HTMLFormElement).requestSubmit();
        (form as HTMLFormElement).requestSubmit();
      });
      await expect(dialog).toContainText("You’re in, Aarav!");
      await expect(dialog.locator(".ticketPass")).toHaveCount(1);
      await expect(page.locator(".mine b")).toHaveText("1");
      await expect(page.locator('[data-event="build"]')).toContainText(
        "69 registered",
      );
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await btn("Done").click();
      await expect(dialog).not.toBeVisible();
      await btn("Drone Club Recruitment").click();
      await btn("Apply now").click();
      await fillContact(page);
      expect(
        await dialog
          .locator(".scrollArea")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await btn("Submit application").click();
      await btn("View My Events").click();
      await expect(dialog).toContainText("Applications");
      await expect(page.locator(".mine b")).toHaveText("2");
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      expect(issues).toEqual([]);
    });
  });
}

test("legacy passes and interests survive refresh and upgrades", async ({
  page,
}) => {
  await start(page);
  await page.evaluate(() => {
    const day = (id: string) =>
      Number(localStorage.getItem("afterclass.date." + id));
    localStorage.setItem("afterclass.date.sky", String(day("sound")));
    localStorage.setItem(
      "afterclass.saved",
      JSON.stringify({
        sound: { pass: "AC-12AB34CD", day: day("sound"), interested: true },
        sky: { pass: "AC-99AABBCC", day: day("sky") },
        mic: { interested: true, day: day("mic") },
      }),
    );
  });
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(6);
  await expect(page.locator(".mine b")).toHaveText("3");
  await button(page, "View pass").click();
  await expect(page.getByRole("dialog")).toContainText("AC-12AB34CD");
  await button(page, "Done").click();
  await page.locator(".mine").click();
  await page.getByText("Beyond the Sky").click();
  await expect(page.getByRole("dialog")).toContainText("AC-99AABBCC");
  await button(page, "Cancel registration").click();
  await button(page, "Yes, cancel").click();
  await expect(page.locator(".mine b")).toHaveText("2");
});

test("PNG contains long attendee name, no email, stable reference", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await start(page);
  const name = "Ana María O’Connell " + "Chandrashekar".repeat(6);
  await button(page, "Register").click();
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email address").fill("private@example.com");
  await button(page, "Confirm registration").click();
  const ticket = page.locator(".ticketPass");
  await expect(ticket).toContainText(name);
  await page.evaluate(async () => {
    await Promise.allSettled(document.getAnimations().map((a) => a.finished));
  });
  await page.screenshot({ path: ".preview/long.png" });
  const bounds = await ticket.evaluate((el) =>
    [
      el,
      el.querySelector(".attendee")!,
      el.querySelector(".attendee strong")!,
      el.querySelector(".passStub")!,
      el.closest(".passScreen")!,
    ].map((n) => [n.className, n.clientWidth, n.scrollWidth]),
  );
  for (const [selector, width, scroll] of bounds)
    expect(scroll, JSON.stringify(bounds) + " " + selector).toBeLessThanOrEqual(
      Number(width),
    );
  const id = await ticket.locator(".passStub b").innerText();
  const dl = page.waitForEvent("download");
  await button(page, "Download pass").click();
  const file = await dl;
  expect(file.suggestedFilename()).toContain(id);
  const bytes = await readFile(await file.path());
  await file.saveAs(".preview/long-download.png");
  expect(bytes.readUInt32BE(16)).toEqual(1440);
  expect(bytes.readUInt32BE(20)).toBeGreaterThan(1872);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "private@example.com",
  );
  await page.reload();
  await button(page, "View pass").click();
  await expect(ticket).toContainText(name);
  await expect(ticket).toContainText(id);
});

test("reduced motion, native scroll keys, focus return and wheel input", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page);
  await page.keyboard.press("PageDown");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.mouse.wheel(0, 350);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.keyboard.press("End");
  await expect(page.getByRole("contentinfo")).toBeInViewport();
  await page.keyboard.press("PageUp");
  await expect(page.getByRole("contentinfo")).not.toBeInViewport();
  const target = button(page, "The Open Mic");
  await target.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(target).toBeFocused();
});
test("poster feedback is scoped and finite, then settled for the pass", async ({
  page,
}) => {
  await start(page);
  const motionEvents = await page.evaluateHandle(() => {
    const seen: string[] = [];
    window.addEventListener("animationstart", (e) =>
      seen.push(e.animationName),
    );
    window.addEventListener("transitionstart", (e) => {
      const target = e.target as Element;
      if (target.closest(".poster"))
        seen.push(target.getAttribute("class") || "");
    });
    return seen;
  });
  // Wait for each real animation/transition start. Two RAFs can race the
  // compositor when Playwright is also scrolling the next card into view.
  for (const [id, cue] of Object.entries({
    build: "blink",
    pixel: "pointer",
    recruit: "prop",
    mic: "echo",
    kick: "ball",
    flag: "scan",
  })) {
    const poster = page.locator("[data-event=" + id + "] .poster");
    await poster.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page
      .locator("[data-event=" + id + "]")
      .hover({ position: { x: 90, y: 80 } });
    await expect.poll(() => motionEvents.jsonValue()).toContain(cue);
  }
  const seen = await motionEvents.jsonValue();
  await motionEvents.dispose();
  for (const expected of ["blink", "pointer", "prop", "echo", "ball", "scan"])
    expect(seen).toContain(expected);
  await button(page, "Register").click();
  await fillContact(page);
  await button(page, "Confirm registration").click();
  const el = page.locator(".ticketPass");
  await expect(el).toBeVisible();
  expect(
    await el
      .locator("svg.vinyl")
      .evaluate((n) => n.getAnimations({ subtree: true }).length),
  ).toBe(0);
  expect(
    await el.evaluate((n) =>
      n
        .getAnimations({ subtree: true })
        .every((a) => Number(a.effect?.getComputedTiming().endTime) <= 1800),
    ),
  ).toBe(true);
});
test("forced colours preserve a visible filter choice", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await start(page);
  await button(page, "Tech").click();
  await expect(button(page, "Tech")).toHaveCSS(
    "text-decoration-line",
    "underline",
  );
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollbarWidth,
    ),
  ).toBe("auto");
});
