import type { Page } from "@playwright/test";
export async function fillContact(page: Page) {
  await page.getByLabel("Full name").fill("Aarav Sharma");
  await page.getByLabel("Email address").fill("aarav@example.com");
  if (await page.getByLabel("Year of study").count()) {
    await page.getByLabel("Year of study").selectOption({ index: 2 });
    await page.getByLabel("Preferred domain").selectOption({ index: 1 });
  }
}
