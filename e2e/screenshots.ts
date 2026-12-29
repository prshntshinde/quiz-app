// Saves every page at three sizes, in light and dark, to screenshots/. Run with `npm run screenshots`.
import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./setup/test-data";

const SIZES = {
  computer: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
  phone: { width: 390, height: 844 },
};

for (const [size, viewport] of Object.entries(SIZES)) {
  for (const colorScheme of ["light", "dark"] as const) {
    test.describe(`${size} ${colorScheme}`, () => {
      test.use({ viewport, colorScheme, contextOptions: { reducedMotion: "reduce" } });

      test("pages", async ({ page, browser }) => {
        test.setTimeout(120_000);
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));

        const shoot = async (name: string, fullPage = true) => {
          await page.waitForLoadState("networkidle");
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth
          );
          expect.soft(overflow, `${name} scrolls sideways`).toBeLessThanOrEqual(0);
          await page.screenshot({
            path: `screenshots/${name}-${size}-${colorScheme}.png`,
            fullPage,
            animations: "disabled",
          });
        };
        const click = (name: string | RegExp) => page.getByRole("button", { name }).click();
        const openFirst = async (name: RegExp) => {
          const href = await page.getByRole("link", { name }).first().getAttribute("href");
          await page.goto(href!);
        };

        await page.goto("/");
        await shoot("home");
        if (size === "phone") {
          await click("Open menu");
          await shoot("menu", false);
        }

        await page.goto("/quiz");
        await shoot("quizzes");
        await click("Rules");
        await shoot("rules", false);
        await page.keyboard.press("Escape");

        await openFirst(/Seed Quiz/);
        await shoot("board");
        await click("Open question 2");
        await shoot("question", false);
        await click("Show options");
        await shoot("options", false);
        await click(/^Option B/);
        await click("Submit answer");
        await shoot("wrong-answer", false);
        await click("Back to board");
        await click("Open question 3");
        await click("Show options");
        await click(/^Option A/);
        await click("Submit answer");
        await shoot("right-answer", false);

        // Without JavaScript a page keeps showing its loading state. Dark mode needs JavaScript, so light only.
        if (colorScheme === "light") {
          const noScript = await browser.newContext({ viewport, javaScriptEnabled: false });
          const loadingPage = await noScript.newPage();
          for (const [name, path] of [["home", "/"], ["quizzes", "/quiz"], ["board", new URL(page.url()).pathname]]) {
            await loadingPage.goto(path);
            await loadingPage.screenshot({ path: `screenshots/loading-${name}-${size}-light.png`, animations: "disabled" });
          }
          await noScript.close();
        }

        await page.goto("/admin/login");
        await shoot("admin-login");
        await loginAsAdmin(page);
        await shoot("admin-dashboard");

        await page.goto("/admin/quiz");
        await shoot("admin-quizzes");
        await click("Delete Seed Quiz 1");
        await shoot("admin-delete", false);
        await click("Cancel");
        await openFirst(/^Edit/);
        await shoot("admin-quiz-edit");
        await page.goto("/admin/quiz/create");
        await shoot("admin-quiz-create");

        await page.goto("/admin/questions");
        await shoot("admin-questions");
        await openFirst(/^Edit/);
        await shoot("admin-question-edit");
        await page.goto("/admin/questions/create");
        await shoot("admin-question-create");

        expect(errors).toEqual([]);
      });
    });
  }
}
