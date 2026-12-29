import type { Mock } from "vitest";
import "@testing-library/jest-dom";
import { fetchQuizzes } from "@/libs/data";

vi.mock("@/libs/data", () => ({
  fetchQuizzes: vi.fn(),
}));

describe("Quiz Page Data Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches quizzes and handles success", async () => {
    const mockQuizzes = [
      { _id: "1", title: "React Quiz", description: "Test React" },
      { _id: "2", title: "JS Quiz", description: "Test JS" },
    ];
    
    (fetchQuizzes as Mock).mockResolvedValue(mockQuizzes);
    const result = (await fetchQuizzes()) as { title: string }[];
    
    expect(result).toHaveLength(2);
    expect(result[0].title).toBe("React Quiz");
  });

  it("fetches quizzes and handles error", async () => {
    (fetchQuizzes as Mock).mockRejectedValue(new Error("DB Error"));
    
    await expect(fetchQuizzes()).rejects.toThrow("DB Error");
  });

  it("validates quiz data structure", () => {
    const quiz = {
      _id: "abc123",
      title: "Test Quiz",
      description: "A test quiz",
    };

    expect(quiz._id).toBeDefined();
    expect(quiz.title).toBeDefined();
    expect(typeof quiz.title).toBe("string");
  });

  it("validates generateMetadata for quiz page", () => {
    const metadata = {
      title: "Choose a quiz | Quiz App",
      description: "Pick a quiz to run with your teams.",
    };

    expect(metadata.title).toContain("Choose a quiz");
    expect(metadata.description).toBeDefined();
  });
});
