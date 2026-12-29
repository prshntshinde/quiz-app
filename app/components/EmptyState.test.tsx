import { render, screen } from "@testing-library/react";
import EmptyState from "./EmptyState";

it("announces what happened and what to do", () => {
  render(<EmptyState message="What happened" description="What to do" />);
  expect(screen.getByRole("status")).toHaveTextContent("What happenedWhat to do");
});
