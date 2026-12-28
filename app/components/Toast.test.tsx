import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ToastProvider, useToast } from "./Toast";

function Trigger({ type }: { type?: "success" | "error" }) {
  const { addToast } = useToast();
  return <button onClick={() => addToast("Hello", type)}>Show</button>;
}

const show = (type?: "success" | "error") => {
  render(
    <ToastProvider>
      <Trigger type={type} />
    </ToastProvider>
  );
  fireEvent.click(screen.getByText("Show"));
};

describe("Toast", () => {
  afterEach(() => vi.useRealTimers());

  it("announces errors as alerts and the rest as status", () => {
    show("error");
    expect(screen.getByRole("alert")).toHaveTextContent("Hello");
  });

  it("closes when dismissed", () => {
    show("success");
    expect(screen.getByRole("status")).toHaveTextContent("Hello");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByText("Hello")).not.toBeInTheDocument();
  });

  it("closes by itself after four seconds", () => {
    vi.useFakeTimers();
    show();
    act(() => vi.advanceTimersByTime(3999));
    expect(screen.getByText("Hello")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByText("Hello")).not.toBeInTheDocument();
  });
});
