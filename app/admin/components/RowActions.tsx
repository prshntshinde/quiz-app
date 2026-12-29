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

/** Makes a whole table cell open the editor. The cell must be `relative`; Safari ignores that on rows. Edit is the link for keyboards and screen readers. */
export function CellLink({ href }: Readonly<{ href: string }>) {
  return <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0" />;
}

export default function RowActions({ name, editHref, previewHref, onDelete }: Readonly<RowActionsProps>) {
  return (
    <div className={cn("flex justify-end", !previewHref && "flex-col items-end sm:flex-row")}>
      <Link href={editHref} aria-label={`Edit ${name}`} className="row-action focus-ring">
        <Pencil className={iconClass} aria-hidden="true" />
        <span className={labelClass}>Edit</span>
      </Link>
      {previewHref && (
        <a
          href={previewHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Preview ${name}`}
          className="row-action focus-ring"
        >
          <Eye className={iconClass} aria-hidden="true" />
          <span className={labelClass}>Preview</span>
        </a>
      )}
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${name}`}
        className="row-action focus-ring text-danger"
      >
        <Trash2 className={iconClass} aria-hidden="true" />
        <span className={labelClass}>Delete</span>
      </button>
    </div>
  );
}
