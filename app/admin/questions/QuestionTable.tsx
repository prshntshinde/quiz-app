"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { deleteQuestion } from "@/lib/actions/questions";
import { useToast } from "@/app/components/Toast";
import EmptyState from "@/app/components/EmptyState";
import { cn } from "@/lib/utils";
import { ConfirmDialog, RowActions } from "../components";

interface Question {
  _id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  answer: number;
  quiz_id: string;
}

interface QuizMap {
  [key: string]: string;
}

interface QuestionTableProps {
  questions: Question[];
  quizMap: QuizMap;
}

const optionLabels = ["A", "B", "C", "D"];

/** The four answers, with the correct one marked by a check and heavier text. */
function Options({ question }: Readonly<{ question: Question }>) {
  const options = [question.optionA, question.optionB, question.optionC, question.optionD];

  return (
    <ol className="mt-2 grid gap-x-6 gap-y-1 text-base md:grid-cols-2">
      {options.map((option, index) => {
        const isCorrect = index === question.answer;
        return (
          <li key={optionLabels[index]} className={cn("flex gap-2", isCorrect ? "font-semibold" : "text-muted-foreground")}>
            <span className="w-4 shrink-0">{optionLabels[index]}</span>
            <span className="min-w-0 break-words">{option}</span>
            {isCorrect && (
              <>
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-success dark:text-teal-300" aria-hidden="true" />
                <span className="sr-only">Correct answer</span>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function QuestionTable({
  questions,
  quizMap,
}: Readonly<QuestionTableProps>) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { addToast } = useToast();
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    question: Question | null;
  }>({ isOpen: false, question: null });

  const handleDeleteClick = (question: Question) => {
    setDeleteDialog({ isOpen: true, question });
  };

  const handleDeleteConfirm = () => {
    const question = deleteDialog.question;
    if (!question) return;

    startTransition(async () => {
      const formData = new FormData();
      formData.append("id", question._id);
      try {
        const result = await deleteQuestion(formData);
        addToast(result.message, "success");
        router.refresh();
      } catch {
        addToast("Failed to delete question", "error");
      } finally {
        setDeleteDialog({ isOpen: false, question: null });
      }
    });
  };

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <EmptyState message="No questions found" description="Add your first question to get started." />
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card">
        <table className="w-full table-fixed">
          <thead className="border-b border-border">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-base font-semibold text-muted-foreground sm:px-6">
                Question
              </th>
              <th scope="col" className="px-4 py-3 text-left text-base font-semibold text-muted-foreground sm:px-6 hidden w-52 xl:table-cell">
                Quiz
              </th>
              <th scope="col" className="hidden w-24 px-4 py-3 text-center text-base font-semibold text-muted-foreground xl:table-cell">
                Answer
              </th>
              <th scope="col" className="w-14 sm:w-[14rem]">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {questions.map((question) => {
              const quizName = quizMap[question.quiz_id] || "Deleted quiz";
              return (
                <tr key={question._id} className="align-top">
                  <td className="break-words px-4 py-4 sm:px-6">
                    <span className="block text-base text-muted-foreground xl:hidden">{quizName}</span>
                    <span className="block text-xl font-semibold leading-snug">{question.question}</span>
                    <Options question={question} />
                  </td>
                  <td className="hidden break-words px-4 py-4 text-base sm:px-6 xl:table-cell">{quizName}</td>
                  <td className="hidden px-4 py-4 text-center text-xl font-semibold leading-snug xl:table-cell">
                    {optionLabels[question.answer]}
                  </td>
                  <td className="py-2 pr-2 sm:pr-3">
                    <RowActions
                      name={question.question}
                      editHref={`/admin/questions/${question._id}`}
                      onDelete={() => handleDeleteClick(question)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Delete question?"
        message={
          <>
            <strong>{deleteDialog.question?.question}</strong> will no longer appear in its quiz or in Admin.
          </>
        }
        confirmLabel="Delete question"
        isLoading={isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialog({ isOpen: false, question: null })}
      />
    </>
  );
}
