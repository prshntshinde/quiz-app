import { render, screen } from "@testing-library/react";
import HomeQuizzes from "./HomeQuizzes";
import { fetchQuizzes } from "@/libs/data";

vi.mock("@/libs/data", () => ({ fetchQuizzes: vi.fn() }));
const mockFetch = vi.mocked(fetchQuizzes);

describe("HomeQuizzes", () => {
  it("links to the four newest quizzes and to the full list", async () => {
    mockFetch.mockResolvedValue(Array.from({ length: 6 }, (_, i) => ({ _id: `q${i}`, title: `Round ${i}` })) as never);
    render(await HomeQuizzes());
    expect(screen.getByRole("link", { name: "Round 5" })).toHaveAttribute("href", "/quiz/q5");
    expect(screen.getAllByRole("link", { name: /^Round/ })).toHaveLength(4);
    expect(screen.queryByRole("link", { name: "Round 0" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse all quizzes" })).toHaveAttribute("href", "/quiz");
  });

  it("says so when there are no quizzes", async () => {
    mockFetch.mockResolvedValue([] as never);
    render(await HomeQuizzes());
    expect(screen.getByText(/No quizzes yet/)).toBeInTheDocument();
  });

  it("does not take the home page down when loading fails", async () => {
    mockFetch.mockRejectedValue(new Error("DB down"));
    render(await HomeQuizzes());
    expect(screen.getByRole("alert")).toHaveTextContent("could not be loaded");
  });
});
