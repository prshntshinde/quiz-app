"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import QuizCard from "@/app/components/QuizCard";
import EmptyState from "@/app/components/EmptyState";

interface QuizData {
  _id: string;
  title: string;
  description?: string;
}

interface QuizListingProps {
  initialQuizzes: QuizData[];
}

const QUIZZES_PER_PAGE = 6;
const pageButton =
  "focus-ring flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-lg font-medium tabular-nums hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40";

export default function QuizListing({ initialQuizzes }: Readonly<QuizListingProps>) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredQuizzes = useMemo(() => {
    if (!searchQuery.trim()) return initialQuizzes;
    const query = searchQuery.toLowerCase();
    return initialQuizzes.filter(
      (quiz) =>
        quiz.title.toLowerCase().includes(query) ||
        quiz.description?.toLowerCase().includes(query)
    );
  }, [initialQuizzes, searchQuery]);

  const totalPages = Math.ceil(filteredQuizzes.length / QUIZZES_PER_PAGE);
  const paginatedQuizzes = useMemo(() => {
    const start = (currentPage - 1) * QUIZZES_PER_PAGE;
    return filteredQuizzes.slice(start, start + QUIZZES_PER_PAGE);
  }, [filteredQuizzes, currentPage]);

  const getPageNumbers = (): (number | "...")[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

    const pages: (number | "...")[] = [];
    pages.push(1);

    if (currentPage > 3) pages.push("...");

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) pages.push("...");

    pages.push(totalPages);
    return pages;
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search quizzes"
            className="focus-ring h-12 w-full rounded-lg border border-input bg-card pl-12 pr-12 text-lg placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
            aria-label="Search quizzes"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="focus-ring absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
        {searchQuery && filteredQuizzes.length > 0 && (
          <output className="mt-2 block text-base text-muted-foreground">
            {filteredQuizzes.length} quiz{filteredQuizzes.length === 1 ? "" : "zes"} matching &ldquo;{searchQuery}&rdquo;
          </output>
        )}
      </div>

      {filteredQuizzes.length > 0 ? (
        <>
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {paginatedQuizzes.map((quiz) => (
              <li key={quiz._id}>
                <QuizCard quiz={quiz} />
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-1 sm:gap-2" aria-label="Pagination">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={pageButton}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <span className="px-3 text-lg tabular-nums sm:hidden">
                Page {currentPage} of {totalPages}
              </span>

              {getPageNumbers().map((page, idx, arr) =>
                page === "..." ? (
                  <span key={`ellipsis-${arr[idx - 1]}-${arr[idx + 1]}`} className="hidden w-6 text-center text-muted-foreground sm:block" aria-hidden="true">
                    &hellip;
                  </span>
                ) : (
                  <button
                    type="button"
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={cn(pageButton, "hidden sm:flex", page === currentPage && "bg-primary text-primary-foreground hover:bg-primary")}
                    aria-label={`Page ${page}`}
                    aria-current={page === currentPage ? "page" : undefined}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={pageButton}
                aria-label="Next page"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      ) : (
        <EmptyState
          message={searchQuery ? "No quizzes found" : "No quizzes yet"}
          description={
            searchQuery ? `Nothing matches "${searchQuery}". Try a different word.` : "Add a quiz from Admin and it will show up here."
          }
          actionLabel={searchQuery ? "Clear search" : undefined}
          actionOnClick={searchQuery ? () => setSearchQuery("") : undefined}
        />
      )}
    </div>
  );
}
