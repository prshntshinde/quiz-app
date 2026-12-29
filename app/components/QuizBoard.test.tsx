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
    expect(screen.getByText("2 of 4")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open question 2, answered" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open question 3" })).toBeInTheDocument();
  });

  it("runs a question from board to answer, saves it, then resets", () => {
    render(board);
    click("Open question 3");
    const dialog = within(screen.getByRole("dialog", { name: "Question 3" }));
    expect(dialog.queryByRole("button", { name: /^Option/ })).not.toBeInTheDocument();
    click("Show options and start timer");
    expect(dialog.getByRole("timer")).toBeInTheDocument();
    click("Option A: Alpha");
    click("Submit answer");
    expect(dialog.getByRole("status")).toHaveTextContent("Wrong");
    expect(dialog.getByRole("button", { name: "Option B: Beta, correct answer" })).toBeInTheDocument();
    expect(dialog.getByText("Because.")).toBeInTheDocument();
    click("Back to board");

    expect(screen.getByText("3 of 4")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(KEY)!).a["3"]).toBe(true);
    click("Reset quiz");
    expect(screen.getByText("0 of 4")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ a: {}, b: { "1": true } });
  });

  it("keeps progress another tab saved for a different quiz", () => {
    render(board);
    localStorage.setItem(KEY, JSON.stringify({ b: { "1": true, "9": true } }));
    click("Open question 3");
    click("Show options and start timer");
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
    expect(screen.getByText("0 of 4")).toBeInTheDocument();
  });

  it("50-50 removes two wrong options once and never leaves a removed one selected", () => {
    render(board);
    click("Open question 3");
    click("Show options and start timer");
    click("Option A: Alpha");
    click("50-50");
    click("Team 1");
    const disabled = ["A: Alpha", "C: Gamma", "D: Delta"].filter(
      (o) => (screen.getByRole("button", { name: `Option ${o}`, hidden: true }) as HTMLButtonElement).disabled
    );
    expect(disabled).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Option B: Beta" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "50-50" })).toBeDisabled();
    const submit = screen.getByRole("button", { name: "Submit answer" });
    expect((submit as HTMLButtonElement).disabled).toBe(disabled.includes("A: Alpha"));
  });

  it("lets each team use 50-50 once per quiz, until it is given back or reset", () => {
    const { unmount } = render(board);
    const openTeams = (n: number) => {
      click(`Open question ${n}`);
      click("Show options and start timer");
      click("50-50");
    };
    openTeams(3);
    click("Team 2");
    click("Back to board");
    unmount();

    render(board);
    openTeams(4);
    expect(screen.getByRole("button", { name: "Team 2 (used)" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Team 1" })).toHaveFocus();
    click("Cancel");
    expect(screen.getByRole("button", { name: "50-50" })).toBeEnabled();
    click("Back to board");

    click("Give 50-50 back to team 2");
    openTeams(4);
    click("Team 2");
    click("Back to board");
    click("Reset quiz");
    expect(screen.queryByText("50-50 used")).not.toBeInTheDocument();
  });

  it("turns 50-50 off when every team has used it", () => {
    localStorage.setItem("quiz-app-contest", JSON.stringify({ a: { teams: 2, usedTeams: [1, 2] } }));
    render(board);
    click("Open question 3");
    click("Show options and start timer");
    expect(screen.getByRole("button", { name: "50-50 used by all teams" })).toBeDisabled();
  });

  it("uses the chosen timer, starts its sound on time and remembers it for this quiz", () => {
    const { unmount } = render(board);
    expect(screen.getByRole("radio", { name: "45 s" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "30 s" }));
    unmount();

    const { container } = render(board);
    click("Open question 3");
    const audio = container.querySelectorAll("audio")[2];
    const seek = vi.spyOn(audio, "currentTime", "set");
    click("Show options and start timer");
    expect(screen.getByRole("timer")).toHaveAccessibleName("30 seconds remaining");
    expect(seek).toHaveBeenCalledWith(15);
  });

  it.each([null, { seconds: 7, teams: 99, usedTeams: "x" }])("falls back to defaults when saved settings are %j", (saved) => {
    localStorage.setItem("quiz-app-contest", JSON.stringify({ a: saved }));
    render(board);
    expect(screen.getByRole("radio", { name: "45 s" })).toBeChecked();
    expect(screen.getByRole("combobox", { name: "Teams" })).toHaveValue("4");
  });

  it("hydrates over the server markup without a mismatch", () => {
    const onRecoverableError = vi.fn();
    const container = document.createElement("div");
    document.body.appendChild(container);
    container.innerHTML = renderToString(board);
    expect(container).toHaveTextContent("0 of 4");

    render(board, { container, hydrate: true, onRecoverableError });

    expect(container).toHaveTextContent("2 of 4");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
