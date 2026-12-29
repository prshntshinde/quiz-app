"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { deleteQuestion } from "@/lib/actions/questions";
import { useToast } from "@/app/components/Toast";
import EmptyState from "@/app/components/EmptyState";
import { CellLink, ConfirmDialog, RowActions } from "../components";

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
        await deleteQuestion(formData);
        addToast("Question deleted", "success");
        router.refresh();
      } catch {
        addToast("Question could not be deleted. Try again.", "error");
      } finally {
        setDeleteDialog({ isOpen: false, question: null });
      }
    });
  };

  if (questions.length === 0) {
    return (
      <div className="rounded-xl bg-card">
        <EmptyState message="No questions yet" description="Questions you add show up on the board of their quiz." />
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl bg-card">
        <table className="w-full table-fixed">
          <colgroup>
            <col />
            <col className="hidden w-52 xl:table-column" />
            <col className="w-14 sm:w-[14rem]" />
          </colgroup>
          <thead className="sr-only">
            <tr>
              <th scope="col">Question</th>
              <th scope="col" className="hidden xl:table-cell">Quiz</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {questions.map((question) => {
              const quizName = quizMap[question.quiz_id] || "Deleted quiz";
              return (
                <tr key={question._id} className="align-top hover:bg-secondary/50">
                  <td className="relative break-words px-4 py-4 sm:px-6">
                    <CellLink href={`/admin/questions/${question._id}`} />
                    <span className="block text-base text-muted-foreground xl:hidden">{quizName}</span>
                    <span className="block text-xl font-semibold leading-snug">{question.question}</span>
                    <p className="mt-1 flex gap-2 text-base text-muted-foreground">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-success dark:text-teal-300" aria-hidden="true" />
                      <span className="sr-only">Correct answer</span>
                      <span>{optionLabels[question.answer]}</span>
                      <span className="min-w-0 break-words">
                        {[question.optionA, question.optionB, question.optionC, question.optionD][question.answer]}
                      </span>
                    </p>
                  </td>
                  <td className="relative hidden break-words px-4 py-4 text-base sm:px-6 xl:table-cell">
                    <CellLink href={`/admin/questions/${question._id}`} />
                    {quizName}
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
