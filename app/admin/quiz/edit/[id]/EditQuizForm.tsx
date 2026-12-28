"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateQuiz } from "@/lib/actions/quiz";
import { useToast } from "@/app/components/Toast";
import { FormField, Input, Textarea, Button } from "@/app/admin/components";

interface HistoryEntry {
  readonly title: string;
  readonly description?: string;
  readonly updatedAt: string;
}

interface QuizData {
  readonly _id: string;
  readonly title?: string;
  readonly description?: string;
  readonly history?: readonly HistoryEntry[];
}

interface EditQuizFormProps {
  readonly quiz: QuizData;
}

export default function EditQuizForm({ quiz }: EditQuizFormProps) {
  const [title, setTitle] = useState(quiz.title || "");
  const [description, setDescription] = useState(quiz.description || "");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { addToast } = useToast();

  const lastHistory = quiz.history?.at(-1) ?? null;

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    try {
      const result = await updateQuiz(formData);
      addToast(result.message, "success");
      router.push("/admin/quiz");
    } catch (error) {
      addToast(error instanceof Error ? error.message : "An error occurred", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
      {lastHistory && (
        <div className="mb-6 rounded-lg bg-secondary p-4 text-base">
          <p className="text-lg font-semibold">Safety backup available</p>
          <p className="mt-1">Title: {lastHistory.title}</p>
          <p>Description: {lastHistory.description || "N/A"}</p>
          <p className="text-muted-foreground">Saved on: {new Date(lastHistory.updatedAt).toLocaleString()}</p>
          <Button
            variant="quiet"
            className="mt-3"
            onClick={() => {
              setTitle(lastHistory.title);
              setDescription(lastHistory.description || "");
            }}
          >
            Restore these values
          </Button>
        </div>
      )}

      <form action={handleSubmit} className="flex flex-col gap-6">
        <input type="hidden" name="id" value={String(quiz._id)} />

        <FormField
          label="Quiz title"
          htmlFor="quiz-title"
          required
        >
          <Input
            type="text"
            name="title"
            id="quiz-title"
            placeholder="Enter quiz title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </FormField>

        <FormField
          label="Quiz description"
          htmlFor="quiz-description"
          required
          hint="Shown under the quiz name."
        >
          <Textarea
            name="description"
            id="quiz-description"
            aria-describedby="quiz-description-hint"
            placeholder="Enter quiz description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </FormField>

        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            isLoading={isLoading}
          >
            Update quiz
          </Button>
          <Button
            variant="quiet"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
