"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateQuiz } from "@/lib/actions/quiz";
import { useToast } from "@/app/components/Toast";
import { FormField, Input, Textarea, Button } from "@/app/admin/components";

interface QuizData {
  readonly _id: string;
  readonly title?: string;
  readonly description?: string;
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

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    try {
      await updateQuiz(formData);
      addToast("Quiz saved", "success");
      router.push("/admin/quiz");
    } catch {
      addToast("Quiz could not be saved. Try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-card p-4 sm:p-6">
      <form action={handleSubmit} className="flex flex-col gap-6">
        <input type="hidden" name="id" value={String(quiz._id)} />

        <FormField label="Title" htmlFor="quiz-title">
          <Input
            type="text"
            name="title"
            id="quiz-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Description" htmlFor="quiz-description">
          <Textarea
            name="description"
            id="quiz-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </FormField>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={isLoading}>
            Save quiz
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
