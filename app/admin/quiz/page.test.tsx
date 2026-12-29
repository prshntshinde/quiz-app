import { render, screen } from "@testing-library/react";
import { addQuiz, setupTestDatabase } from "@/test/database";
import { ToastProvider } from "@/app/components/Toast";
import QuizzesPage from "./page";

const { redirect } = vi.hoisted(() => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`redirect ${url}`);
  }),
}));
vi.mock("next/navigation", () => ({ redirect, useRouter: () => ({ refresh: vi.fn() }) }));

setupTestDatabase();

const open = (page?: string) => QuizzesPage({ searchParams: Promise.resolve({ page }) });

it("shows ten quizzes a page and the full count", async () => {
  for (let n = 1; n <= 11; n++) await addQuiz({ title: `Quiz ${n}`, createdAt: new Date(2026, 0, n) });
  render(<ToastProvider>{await open("2")}</ToastProvider>);

  expect(screen.getByText("11 quizzes")).toBeInTheDocument();
  expect(screen.getByText("Quiz 1")).toBeInTheDocument();
  expect(screen.queryByText("Quiz 2")).not.toBeInTheDocument();
});

it("goes to the last page when the requested one no longer exists", async () => {
  await addQuiz();
  await expect(open("2")).rejects.toThrow("redirect /admin/quiz?page=1");
});
