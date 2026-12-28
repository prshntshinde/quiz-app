import { type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** The list page this page belongs to. */
  back?: { label: string; href: string };
  actions?: ReactNode;
}

export default function PageHeader({ title, subtitle, back, actions }: Readonly<PageHeaderProps>) {
  return (
    <div className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="focus-ring -ml-1 mb-2 inline-flex min-h-11 items-center gap-1 rounded-lg pr-2 text-base font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-4xl font-bold leading-tight">{title}</h1>
          {subtitle && <p className="mt-1 break-words text-lg text-muted-foreground">{subtitle}</p>}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
