import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Pagination from "./Pagination";

const show = (currentPage: number, totalPages: number) =>
  render(<Pagination currentPage={currentPage} totalPages={totalPages} baseUrl="/admin/quiz" />);
const pageNumbers = () => screen.queryAllByRole("link", { name: /go to page/i }).map((link) => link.textContent);

describe("Pagination", () => {
  it("is hidden when everything fits on one page", () => {
    const { container } = show(1, 1);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    [2, 4, ["1", "2", "3", "4"]],
    [1, 10, ["1", "2", "3", "4", "5", "10"]],
    [5, 10, ["1", "4", "5", "6", "10"]],
    [10, 10, ["1", "6", "7", "8", "9", "10"]],
  ])("on page %i of %i links to the right pages", (current, total, expected) => {
    show(current, total);
    expect(pageNumbers()).toEqual(expected);
    expect(screen.getByRole("link", { name: `Go to page ${current}` })).toHaveAttribute("aria-current", "page");
  });

  it("links to the neighbouring, first and last pages", () => {
    show(5, 10);
    const href = (name: string) => screen.getByRole("link", { name }).getAttribute("href");
    expect(href("Go to first page")).toBe("/admin/quiz?page=1");
    expect(href("Go to previous page")).toBe("/admin/quiz?page=4");
    expect(href("Go to next page")).toBe("/admin/quiz?page=6");
    expect(href("Go to last page")).toBe("/admin/quiz?page=10");
  });

  it("keeps the search in the address", () => {
    render(<Pagination currentPage={1} totalPages={2} baseUrl="/quiz?q=noah" />);
    expect(screen.getByRole("link", { name: "Go to page 2" })).toHaveAttribute("href", "/quiz?q=noah&page=2");
  });

  it("disables the steps that lead nowhere", () => {
    show(1, 3);
    expect(screen.getByRole("button", { name: "Go to previous page" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Go to next page" })).toBeInTheDocument();
  });
});
