/** Same layout as the quiz list page, so nothing moves when the quizzes arrive. */
export default function QuizSkeleton() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Choose a quiz</h1>
        <div className="h-12 w-[7.5rem] animate-pulse rounded-lg bg-muted" aria-hidden="true" />
      </div>
      <div className="animate-pulse" aria-hidden="true">
        <div className="mb-6 h-12 max-w-md rounded-lg bg-muted" />
        <div className="divide-y divide-border rounded-xl border border-border bg-card">
          {[1, 2, 3, 4, 5, 6].map((index) => (
            <div key={index}>
              <div className="flex h-[5.875rem] flex-col justify-center gap-3 px-4 sm:h-[6.875rem] sm:px-6">
                <div className="h-6 w-1/3 rounded-md bg-muted" />
                <div className="h-5 w-1/2 rounded-md bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        Loading quizzes...
      </span>
    </main>
  );
}
