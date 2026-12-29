"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createQuiz, updateQuiz } from "@/lib/actions/quiz";
import { useToast } from "@/app/components/Toast";
import { FormField, Input, Textarea, Button } from "@/app/admin/components";

interface QuizFormProps {
  /** The quiz to edit. Leave out to add one. */
  quiz?: { _id: string; title?: string; description?: string };
}

export default function QuizForm({ quiz }: Readonly<QuizFormProps>) {
  const [title, setTitle] = useState(quiz?.title ?? "");
  const [description, setDescription] = useState(quiz?.description ?? "");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (formData: FormData) => {
    const done = quiz ? "saved" : "added";
    setIsLoading(true);
    try {
      await (quiz ? updateQuiz(formData) : createQuiz(formData));
      addToast(`Quiz ${done}`, "success");
      router.push("/admin/quiz");
    } catch {
      addToast(`Quiz could not be ${done}. Try again.`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-card p-4 sm:p-6">
      <form action={handleSubmit} className="flex flex-col gap-6">
        {quiz && <input type="hidden" name="id" value={quiz._id} />}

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
            {quiz ? "Save quiz" : "Add quiz"}
          </Button>
          <Button
            variant="quiet"
            onClick={() => router.push("/admin/quiz")}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
