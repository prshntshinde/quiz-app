import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { vi } from "vitest";
import "@testing-library/jest-dom";
import EditQuizForm from "./EditQuizForm";
import { ToastProvider } from "@/app/components/Toast";

const mockUpdateQuiz = vi.fn();
vi.mock("@/lib/actions/quiz", () => ({
  updateQuiz: (...args: unknown[]) => mockUpdateQuiz(...args),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    back: vi.fn(),
  })),
}));

function renderWithToast(component: React.ReactElement) {
  return render(<ToastProvider>{component}</ToastProvider>);
}

describe("EditQuizForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockQuiz = {
    _id: "123",
    title: "Original Title",
    description: "Original Description",
  };

  it("renders form with quiz title", async () => {
    await act(async () => {
      renderWithToast(<EditQuizForm quiz={mockQuiz} />);
    });
    expect(screen.getByDisplayValue("Original Title")).toBeInTheDocument();
  });

  it("renders form with quiz description", async () => {
    await act(async () => {
      renderWithToast(<EditQuizForm quiz={mockQuiz} />);
    });
    expect(screen.getByDisplayValue("Original Description")).toBeInTheDocument();
  });

  it("renders the save button", async () => {
    await act(async () => {
      renderWithToast(<EditQuizForm quiz={mockQuiz} />);
    });
    expect(screen.getByRole("button", { name: /Save quiz/i })).toBeInTheDocument();
  });

  it("renders Cancel button", async () => {
    await act(async () => {
      renderWithToast(<EditQuizForm quiz={mockQuiz} />);
    });
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
  });

  it("updates title when user types", async () => {
    await act(async () => {
      renderWithToast(<EditQuizForm quiz={mockQuiz} />);
    });
    const titleInput = screen.getByDisplayValue("Original Title");
    fireEvent.change(titleInput, { target: { value: "New Title" } });
    expect(screen.getByDisplayValue("New Title")).toBeInTheDocument();
  });

  it("updates description when user types", async () => {
    await act(async () => {
      renderWithToast(<EditQuizForm quiz={mockQuiz} />);
    });
    const descInput = screen.getByDisplayValue("Original Description");
    fireEvent.change(descInput, { target: { value: "New Description" } });
    expect(screen.getByDisplayValue("New Description")).toBeInTheDocument();
  });

  it("renders hidden id field", async () => {
    await act(async () => {
      renderWithToast(<EditQuizForm quiz={mockQuiz} />);
    });
    const hiddenInput = document.getElementsByName("id")[0];
    expect(hiddenInput).toHaveValue("123");
  });
});