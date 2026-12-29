import { render, screen } from "@testing-library/react";
import Home from "./page";
import { RULES } from "@/lib/constants";

vi.mock("./components/HomeQuizzes", () => ({
  default: () => <div data-testid="quizzes" />,
  HomeQuizzesSkeleton: () => null,
}));

describe("Home Page", () => {
  it("shows the quizzes and every contest rule", () => {
    render(<Home />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByTestId("quizzes")).toBeInTheDocument();
    for (const rule of RULES) expect(screen.getByText(rule.text)).toBeInTheDocument();
  });
});
