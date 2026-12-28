export default function QuizSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="animate-pulse" aria-hidden="true">
        <div className="mb-8 h-12 w-72 max-w-full rounded-lg bg-muted" />
        <div className="mb-6 h-12 max-w-md rounded-lg bg-muted" />
        <div className="divide-y divide-border rounded-xl border border-border bg-card">
          {[1, 2, 3, 4].map((index) => (
            <div key={index} className="space-y-3 p-4 sm:p-6">
              <div className="h-7 w-1/2 rounded-md bg-muted" />
              <div className="h-5 w-3/4 rounded-md bg-muted" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        Loading quizzes...
      </span>
    </div>
  );
}
