"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";

interface ErrorStateProps {
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export default function ErrorState({
  message = "Something went wrong",
  retryLabel = "Try Again",
  onRetry,
}: Readonly<ErrorStateProps>) {
  return (
    <div
      className="flex flex-col items-center justify-center px-4 py-12 text-center"
      role="alert"
      aria-live="assertive"
    >
      <TriangleAlert className="mb-4 h-10 w-10 text-destructive dark:text-rose-300" aria-hidden="true" />
      <h2 className="text-2xl font-bold">
        This page could not load
      </h2>
      <p className="mt-2 max-w-md text-lg text-muted-foreground">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn btn-primary focus-ring mt-6"
          aria-label={retryLabel}
        >
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}
