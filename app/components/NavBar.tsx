"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import DarkModeToggle from "./DarkModeToggle";

import logo from "@/public/HMC_LOGO.svg";
import { cn } from "@/lib/utils";

const links = [
  { label: "Home", href: "/" },
  { label: "Quiz", href: "/quiz" },
  { label: "Admin", href: "/admin" },
];

const linkClass = (active: boolean) =>
  cn(
    "focus-ring flex min-h-11 items-center rounded-lg px-4 text-lg font-medium transition-colors",
    active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
  );

export default function NavBar() {
  const currentPath = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // The quiz board uses the full screen width, so the bar lines up with it.
  const isBoard = currentPath.startsWith("/quiz/");

  const linkProps = (href: string) => {
    const isInside = href !== "/" && currentPath.startsWith(`${href}/`);
    const isExact = href === currentPath;
    return {
      href,
      className: linkClass(isExact || isInside),
      "aria-current": isExact ? ("page" as const) : isInside || undefined,
    };
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card" aria-label="Main navigation">
      <div className={cn("mx-auto px-4 sm:px-6 lg:px-8", !isBoard && "max-w-7xl")}>
        <div className="flex h-16 items-center gap-6">
          <Link href="/" aria-label="Go to homepage" className="focus-ring flex items-center gap-3 rounded-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg dark:bg-white">
              <Image src={logo} alt="HMC Logo" width={40} height={40} priority className="h-10 w-10" />
            </span>
            <span className="text-xl font-bold">Quiz App</span>
          </Link>

          <ul className="hidden gap-1 sm:flex">
            {links.map((link) => (
              <li key={link.href}>
                <Link {...linkProps(link.href)}>{link.label}</Link>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-1">
            <DarkModeToggle />
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="btn-icon focus-ring sm:hidden"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <ul className="space-y-1 border-t border-border py-2 sm:hidden">
            {links.map((link) => (
              <li key={link.href}>
                <Link {...linkProps(link.href)} onClick={() => setIsMobileMenuOpen(false)}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </nav>
  );
}
