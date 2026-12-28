"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteQuiz } from "@/lib/actions/quiz";
import { useToast } from "@/app/components/Toast";
import EmptyState from "@/app/components/EmptyState";
import { ConfirmDialog, RowActions } from "../components";

interface Quiz {
  _id: string | { toString(): string };
  title: string;
  description: string;
}

interface QuizTableProps {
  quizzes: Quiz[];
}

export default function QuizTable({ quizzes }: Readonly<QuizTableProps>) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { addToast } = useToast();
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    quiz: Quiz | null;
  }>({ isOpen: false, quiz: null });

  const handleDeleteClick = (quiz: Quiz) => {
    setDeleteDialog({ isOpen: true, quiz });
  };

  const handleDeleteConfirm = () => {
    const quiz = deleteDialog.quiz;
    if (!quiz) return;

    startTransition(async () => {
      const formData = new FormData();
      formData.append("id", String(quiz._id));
      try {
        const result = await deleteQuiz(formData);
        addToast(result.message, "success");
        router.refresh();
      } catch {
        addToast("Failed to delete quiz", "error");
      } finally {
        setDeleteDialog({ isOpen: false, quiz: null });
      }
    });
  };

  if (quizzes.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <EmptyState message="No quizzes found" description="Add your first quiz to get started." />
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
                Quiz
              </th>
              <th scope="col" className="w-[9.5rem] sm:w-[21rem]">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {quizzes.map((quiz) => (
              <tr key={String(quiz._id)}>
                <td className="break-words px-4 py-4 sm:px-6">
                  <span className="block text-xl font-semibold leading-snug">{quiz.title}</span>
                  {quiz.description && (
                    <span className="line-clamp-2 text-base text-muted-foreground">{quiz.description}</span>
                  )}
                </td>
                <td className="py-2 pr-2 sm:pr-3">
                  <RowActions
                    name={quiz.title}
                    editHref={`/admin/quiz/edit/${quiz._id}`}
                    previewHref={`/quiz/${quiz._id}`}
                    onDelete={() => handleDeleteClick(quiz)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="Delete quiz?"
        message={
          <>
            <strong>{deleteDialog.quiz?.title}</strong> will no longer appear on the site or in Admin. Its questions stay
            in the question list.
          </>
        }
        confirmLabel="Delete quiz"
        isLoading={isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialog({ isOpen: false, quiz: null })}
      />
    </>
  );
}
