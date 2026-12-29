"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface RowActionsProps {
  /** Tells screen readers which row the actions belong to. */
  name: string;
  editHref: string;
  previewHref?: string;
  onDelete: () => void;
}

// Phones show the icons only.
const labelClass = "sr-only sm:not-sr-only";
const iconClass = "h-5 w-5 shrink-0";

/** Edit covers the whole row, which must be `relative`. The other actions sit above it. */
export default function RowActions({ name, editHref, previewHref, onDelete }: Readonly<RowActionsProps>) {
  return (
    <div className={cn("flex justify-end", !previewHref && "flex-col items-end sm:flex-row")}>
      <Link href={editHref} aria-label={`Edit ${name}`} className="row-action focus-ring after:absolute after:inset-0">
        <Pencil className={iconClass} aria-hidden="true" />
        <span className={labelClass}>Edit</span>
      </Link>
      {previewHref && (
        <a
          href={previewHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Preview ${name}`}
          className="row-action focus-ring relative z-10"
        >
          <Eye className={iconClass} aria-hidden="true" />
          <span className={labelClass}>Preview</span>
        </a>
      )}
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${name}`}
        className="row-action focus-ring relative z-10 text-danger"
      >
        <Trash2 className={iconClass} aria-hidden="true" />
        <span className={labelClass}>Delete</span>
      </button>
    </div>
  );
}
