import { expect, test } from "@playwright/test";

test("a generated project brief survives a page refresh", async ({ page }) => {
  await page.goto("/");
  await page
    .getByTestId("multimodal-input")
    .fill("[DEVBRIEF_E2E] Create the release verification brief.");
  await page.getByTestId("send-button").click();

  const brief = page.getByTestId("project-brief-card");
  await expect(brief).toBeVisible({ timeout: 60_000 });
  await expect(brief).toContainText("Release-ready DevBrief");
  await expect(brief).toContainText("Refresh the chat page");
  await expect(page.getByTestId("project-brief-copy")).toBeVisible();
  await expect(page.getByTestId("project-brief-download")).toBeVisible();
  await expect(page.getByTestId("project-brief-copy-json")).toBeVisible();
  await expect(page.getByTestId("project-brief-download-json")).toBeVisible();

  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]+$/);
  await page.reload();

  const restoredBrief = page.getByTestId("project-brief-card");
  await expect(restoredBrief).toBeVisible({ timeout: 30_000 });
  await expect(restoredBrief).toContainText("Release-ready DevBrief");
  await expect(restoredBrief).toContainText(
    "The same brief card is restored from persistence."
  );
});
