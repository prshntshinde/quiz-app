import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { deleteQuestion } from "@/lib/actions/questions";
import QuestionTable from "./QuestionTable";

const refresh = vi.fn();
const addToast = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/actions/questions", () => ({ deleteQuestion: vi.fn() }));
vi.mock("@/app/components/Toast", () => ({ useToast: () => ({ addToast }) }));

const question = {
  _id: "q1",
  question: "Who built the ark?",
  optionA: "Moses",
  optionB: "Noah",
  optionC: "David",
  optionD: "Saul",
  answer: 1,
  quiz_id: "z1",
};

const confirmDelete = () => {
  fireEvent.click(screen.getByRole("button", { name: "Delete Who built the ark?" }));
  fireEvent.click(screen.getByRole("button", { name: "Delete question" }));
};

describe("QuestionTable", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows only the correct answer and links to the rest", () => {
    render(<QuestionTable questions={[question]} quizMap={{ z1: "Round 1" }} />);
    expect(screen.getByText("Correct answer").parentElement).toHaveTextContent(/BNoah$/);
    expect(screen.queryByText("Moses")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit Who built the ark?" })).toHaveAttribute("href", "/admin/questions/q1");
  });

  it("names the quiz as deleted when it is gone", () => {
    render(<QuestionTable questions={[question]} quizMap={{}} />);
    expect(screen.getAllByText("Deleted quiz").length).toBeGreaterThan(0);
  });

  it("deletes the question after confirming", async () => {
    vi.mocked(deleteQuestion).mockResolvedValue({ message: "Question deleted successfully." });
    render(<QuestionTable questions={[question]} quizMap={{ z1: "Round 1" }} />);
    confirmDelete();
    await waitFor(() => expect(addToast).toHaveBeenCalledWith("Question deleted", "success"));
    expect(vi.mocked(deleteQuestion).mock.calls[0][0].get("id")).toBe("q1");
    expect(refresh).toHaveBeenCalled();
  });

  it("says so when deleting fails", async () => {
    vi.mocked(deleteQuestion).mockRejectedValue(new Error("offline"));
    render(<QuestionTable questions={[question]} quizMap={{ z1: "Round 1" }} />);
    confirmDelete();
    await waitFor(() => expect(addToast).toHaveBeenCalledWith("Question could not be deleted. Try again.", "error"));
    expect(refresh).not.toHaveBeenCalled();
  });

  it("says so when there are no questions", () => {
    render(<QuestionTable questions={[]} quizMap={{}} />);
    expect(screen.getByText("No questions yet")).toBeInTheDocument();
  });
});
