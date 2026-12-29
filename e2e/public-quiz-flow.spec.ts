import { test, expect } from "@playwright/test";

test.describe("Public Quiz Flow", () => {
  test("1. Home page loads correctly", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Quiz App/);
    await expect(page.getByRole("heading", { name: /Run a team quiz on the big screen/i })).toBeVisible();
  });

  test("2. Navigate to quiz listing", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Browse all quizzes/i }).click();
    await expect(page).toHaveURL("/quiz");
    await expect(page.getByRole("heading", { name: /Choose a quiz/i })).toBeVisible();
  });

  test("3. Search functionality works", async ({ page }) => {
    await page.goto("/quiz");
    const searchInput = page.getByRole("searchbox", { name: /Search quizzes/i });
    await expect(searchInput).toBeVisible();

    await searchInput.fill("NonExistentQuiz123");
    await expect(page.getByText(/No Quizzes Found/i)).toBeVisible({ timeout: 5000 });

    await searchInput.clear();
    await expect(page.getByText(/No Quizzes Found/i)).not.toBeVisible();
  });

  test("4. Quiz questions page loads with header", async ({ page }) => {
    await page.goto("/quiz");
    await page.waitForLoadState("networkidle");

    const firstQuizLink = page.locator('a[href^="/quiz/"]').first();
    await expect(firstQuizLink).toBeVisible({ timeout: 10000 });
    await firstQuizLink.click();
    await expect(page).toHaveURL(/\/quiz\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Quizzes" })).toBeVisible();
  });

  test("5. Question modal opens and displays content", async ({ page }) => {
    await page.goto("/quiz");
    await page.waitForLoadState("networkidle");

    const firstQuizLink = page.locator('a[href^="/quiz/"]').first();
    await expect(firstQuizLink).toBeVisible({ timeout: 10000 });
    await firstQuizLink.click();
    await page.waitForLoadState("networkidle");

    const questionButton = page.getByRole("button", { name: /Open question 1/i }).first();
    await expect(questionButton).toBeVisible({ timeout: 5000 });
    await questionButton.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Question 1/i })).toBeVisible();
  });

  test("6. Skip navigation link works", async ({ page }) => {
    await page.goto("/");
    const skipLink = page.getByRole("link", { name: /Skip to main content/i });

    await skipLink.focus();
    await expect(skipLink).toBeFocused();
  });

  test("7. Dark mode toggle exists and works", async ({ page }) => {
    await page.goto("/");
    const darkModeToggle = page.getByRole("button", { name: /Switch to dark mode/i });
    await expect(darkModeToggle).toBeVisible();

    await darkModeToggle.click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    const lightModeToggle = page.getByRole("button", { name: /Switch to light mode/i });
    await expect(lightModeToggle).toBeVisible();
  });

  test("8. Mobile menu works on small screens", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: /Open menu/i });
    await expect(menuButton).toBeVisible();

    await menuButton.click();
    await expect(page.getByRole("link", { name: "Home", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Quizzes", exact: true })).toBeVisible();
  });

  test("9. Pagination works on quiz listing", async ({ page }) => {
    await page.goto("/quiz");
    await page.waitForLoadState("networkidle");

    const pagination = page.getByRole("navigation", { name: /Pagination/i });
    await expect(pagination).toBeVisible({ timeout: 5000 });

    const page2Button = pagination.getByRole("link", { name: "Go to page 2" });
    await expect(page2Button).toBeVisible();
    await page2Button.click();
    await expect(page2Button).toHaveAttribute("aria-current", "page");
    await page.reload();
    await expect(page2Button).toHaveAttribute("aria-current", "page");

    await page.getByRole("searchbox").fill("Quiz 7");
    await expect(page).toHaveURL("/quiz?q=Quiz+7");
    await page.reload();
    await expect(page.getByRole("searchbox")).toHaveValue("Quiz 7");
    await expect(page.locator('main a[href^="/quiz/"]')).toHaveCount(1);

    await page.getByRole("searchbox").press("End");
    await page.getByRole("searchbox").pressSequentially("89 x");
    await expect(page).toHaveURL("/quiz?q=Quiz+789+x");
    await expect(page.getByText("No quizzes found")).toBeVisible();
    await page.getByRole("navigation").getByRole("link", { name: "Quizzes", exact: true }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("");
    await expect(page.locator('main a[href^="/quiz/"]')).toHaveCount(6);
  });

  test("10. Progress indicator displays on quiz page", async ({ page }) => {
    await page.goto("/quiz");
    await page.waitForLoadState("networkidle");

    const firstQuizLink = page.locator('a[href^="/quiz/"]').first();
    await expect(firstQuizLink).toBeVisible({ timeout: 10000 });
    await firstQuizLink.click();
    await page.waitForLoadState("networkidle");

    const progressText = page.getByText(/\d+ of \d+/);
    await expect(progressText).toBeVisible({ timeout: 10000 });
  });

  test("11. Host runs a question with the keyboard", async ({ page }) => {
    await page.goto("/quiz");
    await page.locator('a[href^="/quiz/"]').first().click();
    await page.getByRole("button", { name: "Open question 1", exact: true }).click();

    const dialog = page.getByRole("dialog");
    const box = await dialog.boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, ...page.viewportSize() });

    await dialog.getByRole("button", { name: "Show options" }).press("Enter");
    await expect(dialog.getByRole("timer")).toBeVisible();
    await dialog.getByRole("button", { name: /^Option A/ }).press("Enter");
    await dialog.getByRole("button", { name: "Submit answer" }).press("Enter");
    await expect(dialog.getByRole("status")).toHaveText(/Correct|Wrong/);

    await dialog.getByRole("button", { name: "Back to board" }).press("Enter");
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole("button", { name: "Open question 1, answered" })).toBeVisible();
  });

  for (const [size, viewport] of Object.entries({ computer: { width: 1440, height: 900 }, tablet: { width: 820, height: 1180 } })) {
    test(`Options stay still when the answer is submitted (${size})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/quiz");
      await page.locator('a[href^="/quiz/"]').first().click();
      await page.getByRole("button", { name: "Open question 2", exact: true }).click();

      const dialog = page.getByRole("dialog");
      await dialog.getByRole("button", { name: "Show options" }).click();
      const optionA = dialog.getByRole("button", { name: /^Option A/ });
      const before = await optionA.boundingBox();

      await dialog.getByRole("button", { name: "50-50" }).click();
      await expect(dialog.getByRole("button", { name: "Team 1" })).toBeVisible();
      expect(await optionA.boundingBox()).toEqual(before);
      await dialog.getByRole("button", { name: "Cancel" }).click();

      await optionA.click();
      await expect(dialog.getByText("Exodus 32")).not.toBeVisible();
      await dialog.getByRole("button", { name: "Submit answer" }).click();
      await expect(dialog.getByText("Exodus 32")).toBeVisible();
      expect(await optionA.boundingBox()).toEqual(before);
    });
  }

  test("12. Round three timer and one 50-50 per team survive a reload", async ({ page }) => {
    await page.goto("/quiz");
    await page.locator('a[href^="/quiz/"]').first().click();
    await page.getByRole("radio", { name: "30 s" }).check();

    const dialog = page.getByRole("dialog");
    const askFiftyFifty = async () => {
      await page.getByRole("button", { name: "Open question 1", exact: true }).click();
      await dialog.getByRole("button", { name: "Show options" }).click();
      await dialog.getByRole("button", { name: "50-50" }).click();
    };

    await askFiftyFifty();
    await expect(dialog.getByRole("timer")).toHaveAccessibleName(/^(30|2\d) seconds remaining$/);
    await dialog.getByRole("button", { name: "Team 2" }).click();
    await expect(dialog.getByRole("button", { name: /^Option/ })).toHaveCount(2);
    await expect(dialog.getByRole("button", { name: "50-50" })).toBeDisabled();

    await page.reload();
    await expect(page.getByRole("radio", { name: "30 s" })).toBeChecked();
    await askFiftyFifty();
    await expect(dialog.getByRole("button", { name: "Team 2 (used)" })).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Team 1" })).toBeEnabled();
  });

  for (const [size, viewport] of Object.entries({ computer: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } })) {
    test(`Loading screens match the loaded pages (${size})`, async ({ page, browser }) => {
      await page.setViewportSize(viewport);
      await page.goto("/quiz");
      const board = await page.locator('a[href^="/quiz/"]').first().getAttribute("href");

      // Without JavaScript a page keeps showing its loading state.
      const noScript = await browser.newContext({ viewport, javaScriptEnabled: false });
      const loadingPage = await noScript.newPage();
      for (const [path, content] of [["/", "#rules-heading"], ["/quiz", "main .divide-y"], [board!, "main .grid"]]) {
        await loadingPage.goto(path);
        await expect(loadingPage.getByText(/^Loading/)).toBeAttached();
        await page.goto(path);
        await expect(page.getByText(/^Loading/)).toHaveCount(0);
        const loading = await loadingPage.locator(content).first().boundingBox();
        const loaded = await page.locator(content).first().boundingBox();
        expect.soft(Math.abs(loading!.y - loaded!.y), `${path}: ${loading!.y} to ${loaded!.y}`).toBeLessThanOrEqual(1);
      }
      await noScript.close();
    });
  }
});
