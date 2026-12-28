import SideMenu from "../components/SideMenu";
import type { ReactNode } from "react";

interface AdminLayoutProps {
  readonly children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 sm:px-6 lg:flex-row lg:px-8">
      <SideMenu />
      <main id="main-content" className="min-w-0 flex-1 py-6 lg:py-8">
        {children}
      </main>
    </div>
  );
}

export const metadata = {
  title: "Admin | Quiz App",
  description: "Add and edit quizzes and questions.",
};
