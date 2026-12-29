"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  /** Page these links point to. May already hold a query, such as a search. */
  baseUrl: string;
  siblingCount?: number;
}

const pageHref = (baseUrl: string, page: number) => `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}page=${page}`;

function getPageNumbers(
  currentPage: number,
  totalPages: number,
  siblingCount: number
): (number | "...")[] {
  const range = (start: number, end: number) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const totalNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalNumbers) {
    return range(1, totalPages);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const showLeftDots = leftSiblingIndex > 2;
  const showRightDots = rightSiblingIndex < totalPages - 1;

  if (!showLeftDots && showRightDots) {
    const leftRange = range(1, 3 + siblingCount * 2);
    return [...leftRange, "...", totalPages];
  }

  if (showLeftDots && !showRightDots) {
    const rightRange = range(totalPages - (2 + siblingCount * 2), totalPages);
    return [1, "...", ...rightRange];
  }

  const middleRange = range(leftSiblingIndex, rightSiblingIndex);
  return [1, "...", ...middleRange, "...", totalPages];
}

const itemClass =
  "focus-ring flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-lg font-medium tabular-nums";

function StepLink({
  page,
  label,
  disabled,
  baseUrl,
  className,
  children,
}: Readonly<{
  page: number;
  label: string;
  disabled: boolean;
  baseUrl: string;
  className?: string;
  children: ReactNode;
}>) {
  if (disabled) {
    return (
      <button type="button" disabled aria-label={label} className={cn(itemClass, "cursor-not-allowed opacity-40", className)}>
        {children}
      </button>
    );
  }

  return (
    <Link href={pageHref(baseUrl, page)} aria-label={label} className={cn(itemClass, "hover:bg-secondary", className)}>
      {children}
    </Link>
  );
}

export default function Pagination({
  currentPage,
  totalPages,
  baseUrl,
  siblingCount = 1,
}: Readonly<PaginationProps>) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = getPageNumbers(currentPage, totalPages, siblingCount);

  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-1 sm:gap-2">
      {/* Larger screens reach these pages with the page numbers. */}
      <StepLink page={1} label="Go to first page" disabled={currentPage === 1} baseUrl={baseUrl} className="sm:hidden">
        <ChevronsLeft className="h-5 w-5" aria-hidden="true" />
      </StepLink>
      <StepLink page={currentPage - 1} label="Go to previous page" disabled={currentPage === 1} baseUrl={baseUrl}>
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </StepLink>

      <p className="px-3 text-lg tabular-nums sm:hidden">
        Page {currentPage} of {totalPages}
      </p>

      {pages.map((page, index) => {
        if (page === "...") {
          return (
            <span key={`after-${pages[index - 1]}`} className="hidden w-6 text-center text-muted-foreground sm:block" aria-hidden="true">
              &hellip;
            </span>
          );
        }
        const isCurrent = page === currentPage;
        return (
          <Link
            key={page}
            href={pageHref(baseUrl, page)}
            aria-label={`Go to page ${page}`}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              itemClass,
              "hidden sm:flex",
              isCurrent ? "bg-primary text-primary-foreground" : "hover:bg-secondary"
            )}
          >
            {page}
          </Link>
        );
      })}

      <StepLink page={currentPage + 1} label="Go to next page" disabled={currentPage >= totalPages} baseUrl={baseUrl}>
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </StepLink>
      <StepLink
        page={totalPages}
        label="Go to last page"
        disabled={currentPage >= totalPages}
        baseUrl={baseUrl}
        className="sm:hidden"
      >
        <ChevronsRight className="h-5 w-5" aria-hidden="true" />
      </StepLink>
    </nav>
  );
}
