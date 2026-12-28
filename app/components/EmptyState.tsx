"use client";

import Link from "next/link";

interface EmptyStateProps {
  message?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  actionOnClick?: () => void;
}

export default function EmptyState({
  message = "No Items Available",
  description = "Check back soon for new content!",
  actionLabel,
  actionHref,
  actionOnClick,
}: Readonly<EmptyStateProps>) {
  return (
    <div
      className="flex flex-col items-center justify-center px-4 py-12 text-center"
      role="status"
      aria-live="polite"
    >
      <h2 className="text-2xl font-bold">
        {message}
      </h2>
      <p className="mt-2 max-w-md text-lg text-muted-foreground">
        {description}
      </p>
      {actionLabel && actionOnClick && (
        <button
          type="button"
          onClick={actionOnClick}
          className="btn btn-primary focus-ring mt-6"
        >
          {actionLabel}
        </button>
      )}
      {actionLabel && actionHref && !actionOnClick && (
        <Link
          href={actionHref}
          className="btn btn-primary focus-ring mt-6"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
