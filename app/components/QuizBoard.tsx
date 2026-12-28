"use client";

import type { CSSProperties, ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import Question from "@/app/components/Question";
import { useQuizProgress } from "@/lib/useQuizProgress";

export interface BoardQuestion {
  _id: string;
  question_id: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  answer: number;
  explanation: string;
}

interface QuizBoardProps {
  quizId: string;
  questions: BoardQuestion[];
  children: ReactNode;
}

const DESKTOP_COLUMNS = 5;

/** Heading (children), progress and the grid of question numbers. */
export default function QuizBoard({ quizId, questions, children }: Readonly<QuizBoardProps>) {
  const { isAnswered, markAnswered, resetProgress } = useQuizProgress(quizId);
  const answeredCount = questions.filter((q) => isAnswered(q.question_id)).length;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        {children}
        <div className="flex min-h-11 items-center gap-4">
          <p className="text-xl text-muted-foreground">
            <span className="text-2xl font-bold tabular-nums text-foreground">
              {answeredCount} / {questions.length}
            </span>{" "}
            answered
          </p>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={resetProgress}
              aria-label="Reset progress"
              className="focus-ring flex min-h-11 items-center gap-2 rounded-lg px-3 text-lg font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* On desktop the rows share the height below the heading, so the board fills the screen. */}
      <ul
        className="grid auto-rows-[clamp(6rem,15vh,11rem)] grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:auto-rows-[clamp(6rem,calc((100vh-14rem)/var(--rows)-0.75rem),16rem)] lg:grid-cols-5"
        style={{ "--rows": Math.ceil(questions.length / DESKTOP_COLUMNS) } as CSSProperties}
      >
        {questions.map((q) => (
          <li key={q._id} id={"q-" + q.question_id}>
            <Question
              question_id={q.question_id}
              question={q.question}
              option1={q.optionA}
              option2={q.optionB}
              option3={q.optionC}
              option4={q.optionD}
              explanation={q.explanation}
              answer={q.answer}
              isAnswered={isAnswered(q.question_id)}
              onAnswered={markAnswered}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
