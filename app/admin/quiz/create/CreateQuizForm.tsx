"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createQuiz } from "@/lib/actions/quiz";
import { useToast } from "@/app/components/Toast";
import { FormField, Input, Textarea, Button } from "@/app/admin/components";

export default function CreateQuizForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    try {
      await createQuiz(formData);
      setTitle("");
      setDescription("");
      addToast("Quiz added", "success");
      router.push("/admin/quiz");
    } catch {
      addToast("Quiz could not be added. Try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-card p-4 sm:p-6">
      <form action={handleSubmit} className="flex flex-col gap-6">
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
            Add quiz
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
