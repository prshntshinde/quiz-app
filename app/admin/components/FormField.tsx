"use client";

import { type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  /** Rendered with the id `<htmlFor>-hint`, for the control's aria-describedby. */
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export default function FormField({ label, htmlFor, hint, required = false, children }: Readonly<FormFieldProps>) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-lg font-semibold leading-snug">
        {label}
        {required && (
          <span className="ml-1 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p id={htmlFor && `${htmlFor}-hint`} className="text-base text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Input({ className, ...props }: Readonly<React.InputHTMLAttributes<HTMLInputElement>>) {
  return <input className={cn("field focus-ring", className)} {...props} />;
}

export function Textarea({ className, ...props }: Readonly<React.TextareaHTMLAttributes<HTMLTextAreaElement>>) {
  return <textarea className={cn("field focus-ring resize-y", className)} {...props} />;
}

export function Select({ className, ...props }: Readonly<React.SelectHTMLAttributes<HTMLSelectElement>>) {
  return (
    <div className="relative">
      <select className={cn("field focus-ring appearance-none pr-12", className)} {...props} />
      <ChevronDown
        className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}
