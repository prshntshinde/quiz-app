"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import QuizCard from "./QuizCard";
import EmptyState from "./EmptyState";
import Pagination from "./Pagination";

interface QuizData {
  _id: string;
  title: string;
  description?: string;
}

interface QuizListingProps {
  initialQuizzes: QuizData[];
}

const QUIZZES_PER_PAGE = 6;

const listUrl = (query: string) => (query ? `/quiz?${new URLSearchParams({ q: query })}` : "/quiz");

/** The search and page live in the address, so a list can be shared and survives a refresh. */
export default function QuizListing({ initialQuizzes }: Readonly<QuizListingProps>) {
  const params = useSearchParams();
  const searchQuery = params.get("q") ?? "";
  const inputRef = useRef<HTMLInputElement>(null);

  // Back to page 1, without asking the server for the same quizzes again.
  const search = (query: string) => window.history.replaceState(null, "", listUrl(query));

  // Follow Back, Clear and the menu. While someone types, the address is ahead of this render, so leave the box alone.
  useEffect(() => {
    const latest = new URLSearchParams(window.location.search).get("q") ?? "";
    if (inputRef.current && searchQuery === latest) inputRef.current.value = searchQuery;
  }, [searchQuery]);

  const query = searchQuery.trim().toLowerCase();
  const matches = initialQuizzes.filter(
    (quiz) => quiz.title.toLowerCase().includes(query) || quiz.description?.toLowerCase().includes(query)
  );
  const totalPages = Math.ceil(matches.length / QUIZZES_PER_PAGE);
  const currentPage = Math.max(1, Math.min(Number.parseInt(params.get("page") ?? "1", 10) || 1, totalPages));
  const start = (currentPage - 1) * QUIZZES_PER_PAGE;

  return (
    <div>
      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          ref={inputRef}
          defaultValue={searchQuery}
          onChange={(e) => search(e.target.value)}
          placeholder="Search quizzes"
          className="focus-ring h-12 w-full rounded-lg border border-input bg-card pl-12 pr-12 text-lg placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          aria-label="Search quizzes"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => search("")}
            className="focus-ring absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
      <output className="sr-only">{query && matches.length > 0 && `${matches.length} found`}</output>

      {matches.length > 0 ? (
        <>
          <ul className="divide-y divide-border rounded-xl bg-card">
            {matches.slice(start, start + QUIZZES_PER_PAGE).map((quiz) => (
              <li key={quiz._id}>
                <QuizCard quiz={quiz} />
              </li>
            ))}
          </ul>
          <Pagination currentPage={currentPage} totalPages={totalPages} baseUrl={listUrl(searchQuery)} />
        </>
      ) : query ? (
        <EmptyState message="No quizzes found" description="Try a different word." />
      ) : (
        <EmptyState message="No quizzes yet" description="Add a quiz from Admin and it will show up here." />
      )}
    </div>
  );
}
