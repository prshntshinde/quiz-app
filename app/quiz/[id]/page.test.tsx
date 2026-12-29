import { render, screen } from "@testing-library/react";
import { addQuestion, addQuiz, DELETED, setupTestDatabase } from "@/test/database";
import QuestionsPage from "./page";

setupTestDatabase();

const open = async (id: unknown) => render(await QuestionsPage({ params: Promise.resolve({ id: String(id) }) }));

it("shows only this quiz's questions, in number order", async () => {
  const quiz = await addQuiz();
  const other = await addQuiz({ title: "Other" });
  for (const n of [3, 1]) await addQuestion(quiz._id, n);
  await addQuestion(quiz._id, 2, DELETED);
  await addQuestion(other._id, 9);
  await open(quiz._id);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Old Testament");
  expect(screen.getAllByRole("button", { name: /^Open question/ }).map((b) => b.textContent)).toEqual(["1", "3"]);
});

it("says so when the quiz has no questions", async () => {
  await open((await addQuiz())._id);
  expect(screen.getByText("No questions yet")).toBeInTheDocument();
});

it("shows an error for a broken link", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  await open("not-an-id");
  expect(screen.getByText("Error while fetching questions")).toBeInTheDocument();
});
