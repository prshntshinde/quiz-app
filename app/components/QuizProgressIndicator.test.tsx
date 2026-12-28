import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import QuizProgressIndicator from "./QuizProgressIndicator";

const KEY = "quiz-app-progress";

describe("QuizProgressIndicator", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(KEY, JSON.stringify({ a: { "1": true, "2": true }, b: { "1": true } }));
  });

  it("restores saved progress for its quiz", () => {
    render(<QuizProgressIndicator quizId="a" totalQuestions={4} />);
    expect(screen.getByText("2 / 4")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  it("saves newly answered questions and resets", () => {
    render(<QuizProgressIndicator quizId="a" totalQuestions={4} />);

    act(() => {
      globalThis.dispatchEvent(new CustomEvent("questionAnswered", { detail: { question_id: 3 } }));
    });
    expect(screen.getByText("3 / 4")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(KEY)!).a["3"]).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    expect(screen.getByText("0 / 4")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ a: {}, b: { "1": true } });
  });

  it("hydrates over the server placeholder without a mismatch", () => {
    const onRecoverableError = vi.fn();
    const container = document.createElement("div");
    document.body.appendChild(container);
    const ui = <QuizProgressIndicator quizId="a" totalQuestions={4} />;
    container.innerHTML = renderToString(ui);
    expect(container).not.toHaveTextContent("2 / 4");

    render(ui, { container, hydrate: true, onRecoverableError });

    expect(container).toHaveTextContent("2 / 4");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
