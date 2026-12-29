import { fireEvent, render, screen } from "@testing-library/react";
import { addQuiz, DELETED, setupTestDatabase } from "@/test/database";
import QuizPage from "./page";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

setupTestDatabase();

it("lists saved quizzes and links to each, without deleted ones", async () => {
  const quiz = await addQuiz();
  await addQuiz({ title: "Gone", ...DELETED });
  render(await QuizPage());

  expect(screen.getByRole("link", { name: /Old Testament/ })).toHaveAttribute("href", `/quiz/${quiz._id}`);
  expect(screen.queryByText("Gone")).not.toBeInTheDocument();
});

it("restores the search and page from the address", async () => {
  for (let n = 1; n <= 8; n++) await addQuiz({ title: `Psalms ${n}` });
  await addQuiz({ title: "Genesis" });
  window.history.replaceState(null, "", "/quiz?q=psalms&page=2");
  render(await QuizPage());
  expect(screen.getByRole("searchbox")).toHaveValue("psalms");
  expect(screen.getAllByRole("link", { name: /^Psalms/ })).toHaveLength(2);

  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "gen" } });
  expect(window.location.search).toBe("?q=gen");
  expect(screen.getByRole("link", { name: /^Genesis/ })).toBeInTheDocument();
  window.history.replaceState(null, "", "/");
});
