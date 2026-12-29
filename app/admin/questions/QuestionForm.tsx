"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createQuestion, updateQuestion } from "@/lib/actions/questions";
import { useToast } from "@/app/components/Toast";
import { FormField, Input, Textarea, Select, Button } from "@/app/admin/components";

interface QuestionFormProps {
  /** The question to edit. Leave out to add one. */
  question?: {
    _id: string;
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    answer: number;
    explanation: string;
    quiz_id: string;
  };
  quizzes: { _id: string; title: string }[];
}

export default function QuestionForm({ question, quizzes }: Readonly<QuestionFormProps>) {
  // The quiz of an old question may have been deleted. Then the admin has to pick another one before saving.
  const hasQuiz = quizzes.some((quiz) => quiz._id === question?.quiz_id);
  const [quizId, setQuizId] = useState(hasQuiz ? question?.quiz_id : "");
  const [text, setText] = useState(question?.question ?? "");
  const [options, setOptions] = useState([
    question?.optionA ?? "",
    question?.optionB ?? "",
    question?.optionC ?? "",
    question?.optionD ?? "",
  ]);
  const [answer, setAnswer] = useState(question?.answer ?? 0);
  const [explanation, setExplanation] = useState(question?.explanation ?? "");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { addToast } = useToast();

  const handleSubmit = async (formData: FormData) => {
    const done = question ? "saved" : "added";
    setIsLoading(true);
    try {
      await (question ? updateQuestion(formData) : createQuestion(formData));
      addToast(`Question ${done}`, "success");
      router.push("/admin/questions");
    } catch {
      addToast(`Question could not be ${done}. Try again.`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-card p-4 sm:p-6">
      <form action={handleSubmit} className="flex flex-col gap-6">
        {question && <input type="hidden" name="id" value={question._id} />}

        <FormField label="Quiz" htmlFor="quiz_id">
          <Select name="quiz_id" id="quiz_id" value={quizId} onChange={(e) => setQuizId(e.target.value)} required>
            {!hasQuiz && <option value="">Select a quiz</option>}
            {quizzes.map((quiz) => (
              <option key={quiz._id} value={quiz._id}>
                {quiz.title}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Question" htmlFor="question">
          <Textarea name="question" id="question" rows={3} value={text} onChange={(e) => setText(e.target.value)} required />
        </FormField>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {["A", "B", "C", "D"].map((letter, index) => (
            <FormField key={letter} label={`Option ${letter}`} htmlFor={`option${index + 1}`}>
              <Input
                type="text"
                name={`option${index + 1}`}
                id={`option${index + 1}`}
                value={options[index]}
                onChange={(e) => setOptions(options.map((option, i) => (i === index ? e.target.value : option)))}
                required
              />
            </FormField>
          ))}
        </div>

        <FormField label="Correct answer" htmlFor="answer">
          <Select name="answer" id="answer" value={answer} onChange={(e) => setAnswer(Number(e.target.value))} required>
            {["A", "B", "C", "D"].map((letter, index) => (
              <option key={letter} value={index}>
                {options[index] || `Option ${letter}`}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Explanation (optional)" htmlFor="explanation">
          <Textarea
            name="explanation"
            id="explanation"
            rows={3}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
          />
        </FormField>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={isLoading}>
            {question ? "Save question" : "Add question"}
          </Button>
          <Button variant="quiet" onClick={() => router.push("/admin/questions")}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
