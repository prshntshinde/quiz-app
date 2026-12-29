import { renderToStaticMarkup } from "react-dom/server";
import RootLayout from "./layout";

vi.mock("next/font/google", () => ({
  Anek_Latin: () => ({ variable: "latin" }),
  Anek_Devanagari: () => ({ variable: "devanagari" }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.stubGlobal("matchMedia", () => ({ matches: false }));

it("wraps the page with the language, a skip link and the menu", () => {
  const page = new DOMParser().parseFromString(
    renderToStaticMarkup(<RootLayout><main id="main-content">Page</main></RootLayout>),
    "text/html"
  );

  expect(page.documentElement.lang).toBe("en");
  expect(page.body.querySelector("a")?.getAttribute("href")).toBe("#main-content");
  expect(page.querySelector("nav")).not.toBeNull();
  expect(page.querySelector("#main-content")?.textContent).toBe("Page");
});
