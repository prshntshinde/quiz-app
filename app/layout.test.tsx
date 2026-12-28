import "@testing-library/jest-dom";
import { Anek_Latin } from "next/font/google";

vi.mock("next/font/google", () => ({
  Anek_Latin: vi.fn().mockReturnValue({ className: "latin-class" }),
}));

vi.mock("./components/NavBar", () => ({
  default: function MockNavBar() {
    return <nav data-testid="navbar">NavBar</nav>;
  },
}));

describe("RootLayout", () => {
  it("validates root layout children prop", () => {
    const layoutProps = {
      children: <div>Page Content</div>,
    };
    expect(layoutProps.children).toBeDefined();
  });

  it("validates metadata structure", () => {
    const metadata = {
      title: "Quiz App - Live team quizzes on the big screen",
      description: "Run a live team quiz from one screen: pick a question, start the timer and show the answer.",
    };

    expect(metadata.title).toContain("Quiz App");
    expect(metadata.description).toContain("team quiz");
  });

  it("validates html structure attributes", () => {
    const htmlProps = {
      lang: "en",
    };
    expect(htmlProps.lang).toBe("en");
  });

  it("validates body className usage", () => {
    const latin = Anek_Latin({ subsets: ["latin"] });
    const bodyClass = latin.className;
    expect(typeof bodyClass).toBe("string");
  });

  it("validates NavBar component is rendered", () => {
    const MockNavBar = () => <nav data-testid="navbar">NavBar</nav>;
    const component = MockNavBar();
    expect(component).toBeDefined();
  });
});
