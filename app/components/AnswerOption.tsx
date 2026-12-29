"use client";

import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type OptionStatus = "correct" | "wrong" | "fifty_fifty" | "selected" | null;

interface AnswerOptionProps {
  id: string;
  label: string;
  text: string;
  index: number;
  isSelected: boolean;
  status: OptionStatus;
  disabled: boolean;
  onSelect: (index: number) => void;
}

const statusStyles: Record<string, string> = {
  correct: "bg-success text-success-foreground",
  wrong: "bg-destructive text-destructive-foreground",
  fifty_fifty: "invisible",
  selected: "bg-primary text-primary-foreground",
  default: "bg-tile text-foreground enabled:hover:bg-tile/80",
};

export default function AnswerOption({
  id,
  label,
  text,
  index,
  isSelected,
  status,
  disabled,
  onSelect,
}: Readonly<AnswerOptionProps>) {
  const baseClasses =
    "focus-ring flex min-h-16 w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-[clamp(1.375rem,1.1rem_+_1.2vw,2.5rem)] font-medium leading-tight transition-colors sm:px-6 sm:py-4";

  const getStatusClass = (): string => {
    if (status === "correct") return statusStyles.correct;
    if (status === "wrong") return statusStyles.wrong;
    if (status === "fifty_fifty") return statusStyles.fifty_fifty;
    if (isSelected) return statusStyles.selected;
    return statusStyles.default;
  };

  const handleClick = () => {
    if (!disabled && status !== "fifty_fifty") {
      onSelect(index);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <button
      type="button"
      id={id}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled || status === "fifty_fifty"}
      aria-label={`Option ${label}: ${text}${status === "correct" ? ", correct answer" : ""}${status === "wrong" ? ", wrong" : ""}`}
      aria-pressed={isSelected}
      aria-disabled={disabled || status === "fifty_fifty"}
      className={cn(baseClasses, getStatusClass())}
    >
      <span className="w-[1ch] shrink-0 font-bold">{label}</span>
      <span className="min-w-0 flex-1 break-words">{text}</span>
      {/* Always takes its space, so the text does not wrap differently once the answer is marked. */}
      <span className="h-8 w-8 shrink-0" aria-hidden="true">
        {status === "correct" && <Check className="h-8 w-8" />}
        {status === "wrong" && <X className="h-8 w-8" />}
      </span>
    </button>
  );
}
