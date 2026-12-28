import { Anek_Devanagari, Anek_Latin } from "next/font/google";
import "./globals.css";
import NavBar from "./components/NavBar";
import { ToastProvider } from "./components/Toast";
import type { ReactNode } from "react";

// One design for both scripts. Latin comes first: its metrics centre text in buttons.
const latin = Anek_Latin({ subsets: ["latin"], variable: "--font-latin" });
const devanagari = Anek_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari" });

export const metadata = {
  title: "Quiz App - Live team quizzes on the big screen",
  description:
    "Run a live team quiz from one screen: pick a question, start the timer and show the answer.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: Readonly<RootLayoutProps>) {
  return (
    <html lang="en" className={`${latin.variable} ${devanagari.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem("theme");
                if (theme === "dark" || (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
                  document.documentElement.classList.add("dark");
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="font-sans flex flex-col min-h-screen">
        <a
          href="#main-content"
          className="btn btn-primary focus-ring sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[9999]"
        >
          Skip to main content
        </a>
        <ToastProvider>
          <NavBar />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}