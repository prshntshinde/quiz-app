"use client";

import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "quiet" | "danger";
  isLoading?: boolean;
}

const variantStyles = {
  primary: "btn-primary",
  quiet: "btn-quiet",
  danger: "btn-danger",
};

export default function Button({
  variant = "primary",
  isLoading = false,
  children,
  className,
  disabled,
  ...props
}: Readonly<ButtonProps>) {
  return (
    <button
      type="button"
      className={cn("btn focus-ring", variantStyles[variant], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
