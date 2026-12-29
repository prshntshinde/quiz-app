"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleHelp, LayoutDashboard, ListChecks, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { label: "Dashboard", href: "/admin/dashboard", Icon: LayoutDashboard },
  { label: "Quizzes", href: "/admin/quiz", Icon: ListChecks },
  { label: "Questions", href: "/admin/questions", Icon: CircleHelp },
];

const itemClass =
  "focus-ring flex min-h-11 items-center gap-3 rounded-lg px-2 text-base font-medium transition-colors hover:bg-secondary hover:text-foreground min-[360px]:px-3 lg:w-full lg:text-lg";

export default function SideMenu() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") return null;

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/admin");
  };

  return (
    <aside className="-mx-4 flex items-center gap-1 overflow-x-auto [scrollbar-width:thin] border-b border-border px-4 py-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:mr-8 lg:w-52 lg:shrink-0 lg:flex-col lg:items-stretch lg:overflow-visible lg:border-b-0 lg:border-r lg:px-0 lg:py-8 lg:pr-4">
      <nav aria-label="Admin navigation">
        <ul className="flex gap-1 lg:flex-col">
          {links.map(({ label, href, Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(itemClass, active ? "nav-current" : "text-muted-foreground")}
                >
                  <Icon className="hidden h-5 w-5 sm:block" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <button
        type="button"
        onClick={handleLogout}
        className={cn(itemClass, "ml-auto text-muted-foreground lg:ml-0 lg:mt-4")}
      >
        <LogOut className="h-5 w-5" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Sign out</span>
      </button>
    </aside>
  );
}
