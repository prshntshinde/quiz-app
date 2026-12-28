import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { deleteQuiz } from "@/lib/actions/quiz";
import QuizTable from "./QuizTable";

const refresh = vi.fn();
const addToast = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/actions/quiz", () => ({ deleteQuiz: vi.fn() }));
vi.mock("@/app/components/Toast", () => ({ useToast: () => ({ addToast }) }));

const quizzes = [{ _id: "abc", title: "Round 1", description: "First round" }];

describe("QuizTable", () => {
  beforeEach(() => vi.clearAllMocks());

  it("previews the public quiz page", () => {
    render(<QuizTable quizzes={quizzes} />);
    expect(screen.getByRole("link", { name: "Preview Round 1" })).toHaveAttribute("href", "/quiz/abc");
  });

  it("deletes only after the dialog is confirmed", async () => {
    vi.mocked(deleteQuiz).mockResolvedValue({ message: "Quiz deleted successfully." });
    render(<QuizTable quizzes={quizzes} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete Round 1" }));
    expect(screen.getByText(/questions stay in the question list/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(deleteQuiz).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Delete Round 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete quiz" }));
    await waitFor(() => expect(addToast).toHaveBeenCalledWith("Quiz deleted successfully.", "success"));
    expect(vi.mocked(deleteQuiz).mock.calls[0][0].get("id")).toBe("abc");
    expect(refresh).toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("says so when there are no quizzes", () => {
    render(<QuizTable quizzes={[]} />);
    expect(screen.getByText("No quizzes found")).toBeInTheDocument();
  });
});
