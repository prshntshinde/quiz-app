import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import QuizBoard, { type BoardQuestion } from "./QuizBoard";

const KEY = "quiz-app-progress";
const questions: BoardQuestion[] = [1, 2, 3, 4].map((n) => ({
  _id: `id${n}`,
  question_id: n,
  question: `Question text ${n}`,
  optionA: "Alpha",
  optionB: "Beta",
  optionC: "Gamma",
  optionD: "Delta",
  answer: 1,
  explanation: "Because.",
}));
const board = (
  <QuizBoard quizId="a" questions={questions}>
    <h1>Round 1</h1>
  </QuizBoard>
);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

describe("QuizBoard", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(KEY, JSON.stringify({ a: { "1": true, "2": true }, b: { "1": true } }));
  });

  it("restores saved progress for its quiz and marks those questions", () => {
    render(board);
    expect(screen.getByText("2 / 4")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open question 2, answered" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open question 3" })).toBeInTheDocument();
  });

  it("runs a question from board to answer, saves it, then resets", () => {
    render(board);
    click("Open question 3");
    const dialog = within(screen.getByRole("dialog", { name: "Question 3" }));
    expect(dialog.queryByRole("button", { name: /^Option/ })).not.toBeInTheDocument();
    click("Show options");
    expect(dialog.getByRole("timer")).toBeInTheDocument();
    click("Option A: Alpha");
    click("Submit answer");
    expect(dialog.getByRole("status")).toHaveTextContent("Wrong");
    expect(dialog.getByRole("button", { name: "Option B: Beta, correct answer" })).toBeInTheDocument();
    expect(dialog.getByText("Because.")).toBeInTheDocument();
    click("Back to board");

    expect(screen.getByText("3 / 4")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(KEY)!).a["3"]).toBe(true);
    click("Reset progress");
    expect(screen.getByText("0 / 4")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ a: {}, b: { "1": true } });
  });

  it("keeps progress another tab saved for a different quiz", () => {
    render(board);
    localStorage.setItem(KEY, JSON.stringify({ b: { "1": true, "9": true } }));
    click("Open question 3");
    click("Show options");
    click("Option B: Beta");
    click("Submit answer");
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({
      a: { "1": true, "2": true, "3": true },
      b: { "1": true, "9": true },
    });
  });

  it.each(["null", "not json"])("starts empty when saved progress is %s", (saved) => {
    localStorage.setItem(KEY, saved);
    render(board);
    expect(screen.getByText("0 / 4")).toBeInTheDocument();
  });

  it("50-50 removes two wrong options once and never leaves a removed one selected", () => {
    render(board);
    click("Open question 3");
    click("Show options");
    click("Option A: Alpha");
    click("50-50");
    const disabled = ["A: Alpha", "C: Gamma", "D: Delta"].filter(
      (o) => (screen.getByRole("button", { name: `Option ${o}`, hidden: true }) as HTMLButtonElement).disabled
    );
    expect(disabled).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Option B: Beta" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "50-50" })).toBeDisabled();
    const submit = screen.getByRole("button", { name: "Submit answer" });
    expect((submit as HTMLButtonElement).disabled).toBe(disabled.includes("A: Alpha"));
  });

  it("hydrates over the server markup without a mismatch", () => {
    const onRecoverableError = vi.fn();
    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = renderToString(board);
    expect(container).toHaveTextContent("0 / 4");

    render(board, { container, hydrate: true, onRecoverableError });

    expect(container).toHaveTextContent("2 / 4");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
