import { render, screen } from "@testing-library/react";
import ErrorState from "./ErrorState";

it("announces what happened and what to do", () => {
  render(<ErrorState message="What happened" description="What to do" />);
  expect(screen.getByRole("alert")).toHaveTextContent("What happenedWhat to do");
});
