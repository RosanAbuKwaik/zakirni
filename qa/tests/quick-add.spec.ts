import { expect, test } from "@playwright/test";
import { mockBackend } from "./mock-backend";

const TASK = "مراجعة تقرير تجريبي";

test("QA-01: parser is down, urgent task is still added once with the same text", async ({ page }) => {
  const calls = await mockBackend(page);
  await page.goto("/");

  await page.getByTitle("عاجل", { exact: true }).click();
  await page.locator("#quick-add-input").fill(TASK);
  await page.locator("#quick-add-input").press("Enter");

  const urgent = page.locator("section").filter({ has: page.getByRole("heading", { name: "المهام العاجلة" }) });
  await expect(urgent.getByText(TASK, { exact: true })).toHaveCount(1);
  await expect(page.locator("#quick-add-input")).toHaveValue("");

  expect(calls.parser).toBe(1);
  expect(calls.saves).toHaveLength(1);
  expect(calls.saves[0]).toMatchObject({ title: TASK, priority: "urgent" });
});

test("QA-02: parser is down and no priority chosen, task is saved as important", async ({ page }) => {
  const calls = await mockBackend(page);
  await page.goto("/");

  await page.locator("#quick-add-input").fill(TASK);
  await page.locator("#quick-add-input").press("Enter");

  await expect.poll(() => calls.saves.length).toBe(1);
  expect(calls.saves[0]).toMatchObject({ title: TASK, priority: "important" });
  await expect(page.getByRole("heading", { name: "المهام العاجلة" })).toHaveCount(0);
});

test("QA-03: saving fails, the typed text stays so the user can retry", async ({ page }) => {
  // Known bug, see qa/README.md. Remove this line when it is fixed.
  test.fail();

  const calls = await mockBackend(page, { saveFails: true });
  await page.goto("/");

  await page.locator("#quick-add-input").fill(TASK);
  await page.locator("#quick-add-input").press("Enter");

  await expect(page.getByText("خطأ في إضافة المهمة").first()).toBeVisible();
  await expect(page.locator("#quick-add-input")).toBeEnabled();
  expect(calls.saves).toHaveLength(1);
  await expect(page.locator("#quick-add-input")).toHaveValue(TASK);
});
