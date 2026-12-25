import { expect, test, type Page } from "@playwright/test";
import { mockBackend } from "./mock-backend";

const TASK = "مراجعة تقرير تجريبي";
const DETAILS = "ملاحظات تجريبية";
const errorMessage = (page: Page) => page.getByText("خطأ في إضافة المهمة").first();

test.describe("Add task window", () => {
  const titleField = (page: Page) => page.getByPlaceholder("مثال: إنهاء تقرير العمل");
  const detailsField = (page: Page) => page.getByPlaceholder("تفاصيل إضافية...");

  async function addFromWindow(page: Page) {
    await page.goto("/");
    await expect(page.locator("#quick-add-input")).toBeVisible();
    await page.keyboard.press("n");
    await titleField(page).fill(TASK);
    await detailsField(page).fill(DETAILS);
    await page.getByRole("button", { name: "إضافة المهمة", exact: true }).click();
  }

  test("QA-04: saving works, the task is added and the window closes", async ({ page }) => {
    const calls = await mockBackend(page);
    await addFromWindow(page);

    await expect(titleField(page)).toBeHidden();
    await expect.poll(() => calls.saves.length).toBe(1);
    expect(calls.saves[0]).toMatchObject({ title: TASK, description: DETAILS });
  });

  test("QA-05: saving fails, the window stays open with the typed text", async ({ page }) => {
    await mockBackend(page, { saveFails: true });
    await addFromWindow(page);

    await expect(errorMessage(page)).toBeVisible();
    await expect(titleField(page)).toHaveValue(TASK);
    await expect(detailsField(page)).toHaveValue(DETAILS);
  });

  test("QA-08: a double-click on the add button saves the task once", async ({ page }) => {
    const calls = await mockBackend(page);
    await page.goto("/");
    await expect(page.locator("#quick-add-input")).toBeVisible();
    await page.keyboard.press("n");
    await titleField(page).fill(TASK);
    await page.getByRole("button", { name: "إضافة المهمة", exact: true }).dblclick();

    await expect(titleField(page)).toBeHidden();
    await expect(page.getByRole("heading", { name: "المهام المهمة" })).toBeVisible();
    expect(calls.saves).toHaveLength(1);
  });
});

test.describe("Floating voice button", () => {
  const voiceButton = (page: Page) => page.locator("button.fixed.bottom-6.right-6");
  const successMessage = (page: Page) => page.getByText("تمت إضافة المهمة!", { exact: true });

  // Replaces the microphone: starting to listen "hears" the task straight away.
  async function addByVoice(page: Page) {
    await page.addInitScript((text) => {
      class FakeSpeechRecognition {
        onresult?: (event: unknown) => void;
        onend?: () => void;
        start() {
          setTimeout(() => {
            this.onresult?.({ results: [Object.assign([{ transcript: text }], { isFinal: true })] });
            this.onend?.();
          }, 100);
        }
        stop() {}
      }
      Object.assign(window, { SpeechRecognition: FakeSpeechRecognition, webkitSpeechRecognition: FakeSpeechRecognition });
    }, TASK);
    await page.goto("/");
    await voiceButton(page).click();
  }

  test("QA-06: saving works, the spoken task is added once with a success message", async ({ page }) => {
    const calls = await mockBackend(page);
    await addByVoice(page);

    await expect(successMessage(page)).toBeVisible();
    expect(calls.saves).toHaveLength(1);
    expect(calls.saves[0]).toMatchObject({ title: TASK, priority: "important" });
  });

  test("QA-07: saving fails, no success message is shown", async ({ page }) => {
    const calls = await mockBackend(page, { saveFails: true });
    await addByVoice(page);

    await expect(errorMessage(page)).toBeVisible();
    await expect(voiceButton(page)).toBeEnabled();
    expect(calls.saves).toHaveLength(1);
    // Checked once, on purpose: a retrying check would pass when the message fades away.
    expect(await successMessage(page).count()).toBe(0);
  });
});
