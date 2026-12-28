import { render, screen } from "@testing-library/react";
import Hero from "./Hero";

describe("Hero", () => {
  it("shows the heading next to its content", () => {
    render(<Hero><p>Quiz list</p></Hero>);
    expect(screen.getByRole("heading", { level: 1, name: "Team quiz, live on the big screen" })).toBeInTheDocument();
    expect(screen.getByText("Quiz list")).toBeInTheDocument();
  });
});
