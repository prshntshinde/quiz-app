import { PageHeader } from "@/app/admin/components";
import QuizForm from "../QuizForm";

export default function CreateQuiz() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add quiz"
        back={{ label: "Quizzes", href: "/admin/quiz" }}
      />
      <QuizForm />
    </div>
  );
}

export function generateMetadata() {
  return {
    title: "Add quiz | Quiz App",
  };
}
