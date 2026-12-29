import { render, screen } from "@testing-library/react";
import { addQuiz, DELETED, setupTestDatabase } from "@/test/database";
import QuizPage from "./page";

setupTestDatabase();

it("lists saved quizzes and links to each, without deleted ones", async () => {
  const quiz = await addQuiz();
  await addQuiz({ title: "Gone", ...DELETED });
  render(await QuizPage());

  expect(screen.getByRole("link", { name: /Old Testament/ })).toHaveAttribute("href", `/quiz/${quiz._id}`);
  expect(screen.queryByText("Gone")).not.toBeInTheDocument();
});
