import { render, screen } from "@testing-library/react";
import { addQuestion, addQuiz, setupTestDatabase } from "@/test/database";
import { ToastProvider } from "@/app/components/Toast";
import QuestionsPage from "./page";

const { redirect } = vi.hoisted(() => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`redirect ${url}`);
  }),
}));
vi.mock("next/navigation", () => ({ redirect, useRouter: () => ({ refresh: vi.fn() }) }));

setupTestDatabase();

const open = (page?: string) => QuestionsPage({ searchParams: Promise.resolve({ page }) });

it("names the quiz each question belongs to", async () => {
  const quiz = await addQuiz();
  await addQuestion(quiz._id, 1);
  render(<ToastProvider>{await open()}</ToastProvider>);

  expect(screen.getByText("1 question in 1 quiz")).toBeInTheDocument();
  expect(screen.getByRole("row", { name: /Question text 1.*Old Testament/ })).toBeInTheDocument();
});

it("goes to the last page when the requested one no longer exists", async () => {
  await addQuestion((await addQuiz())._id, 1);
  await expect(open("2")).rejects.toThrow("redirect /admin/questions?page=1");
});
