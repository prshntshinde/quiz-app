import { PageHeader } from "@/app/admin/components";
import CreateQuizForm from "./CreateQuizForm";

export default function CreateQuiz() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add quiz"
        back={{ label: "Quizzes", href: "/admin/quiz" }}
      />
      <CreateQuizForm />
    </div>
  );
}

export function generateMetadata() {
  return {
    title: "Add quiz | Quiz App",
  };
}
