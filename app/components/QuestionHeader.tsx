import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Longer questions get smaller text so the options stay on screen.
const LONG_QUESTION = 110;

interface QuestionHeaderProps {
  questionId: number;
  question: string;
  children?: ReactNode;
}

export default function QuestionHeader({ questionId, question, children }: Readonly<QuestionHeaderProps>) {
  return (
    <div>
      <div className="flex h-16 items-center justify-between gap-4 sm:h-20">
        <h2 id="modal-title" className="text-2xl font-medium text-muted-foreground">
          Question {questionId}
        </h2>
        {children}
      </div>
      <p
        className={cn(
          "mt-4 break-words font-semibold",
          question.length > LONG_QUESTION
            ? "max-w-[44ch] text-[clamp(1.5rem,1.2rem_+_1.9vw,3.5rem)] leading-[1.15]"
            : "max-w-[26ch] text-[clamp(2rem,1.6rem_+_3.2vw,5.5rem)] leading-[1.15]"
        )}
      >
        {question || "Question text not available"}
      </p>
    </div>
  );
}
