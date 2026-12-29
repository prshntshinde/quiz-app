import type { CSSProperties } from "react";

/** Same layout as the quiz board: back link, title, contest settings, then tiles. */
export default function Loading() {
  return (
    <main id="main-content" className="mx-auto w-full px-4 pb-6 pt-4 sm:px-6 lg:px-8">
      <div className="animate-pulse" aria-hidden="true">
        <div className="mb-2 flex h-11 items-center">
          <div className="h-5 w-36 rounded-md bg-muted" />
        </div>
        <div className="mb-2 flex h-[2.8125rem] items-center sm:h-12">
          <div className="h-10 w-72 max-w-full rounded-lg bg-muted" />
        </div>
        <div className="mb-4 flex h-11 items-center">
          <div className="h-6 w-64 rounded-md bg-muted" />
        </div>
        <div
          className="grid auto-rows-[clamp(6rem,15vh,11rem)] grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:auto-rows-[clamp(6rem,calc((100vh-17rem)/var(--rows)-0.75rem),16rem)] lg:grid-cols-5"
          style={{ "--rows": 3 } as CSSProperties}
        >
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} className="rounded-lg bg-muted" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading questions...</span>
    </main>
  );
}
