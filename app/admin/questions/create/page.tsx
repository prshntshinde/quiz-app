import { getAllQuizzes } from "@/lib/quizzes";
import QuestionForm from "../QuestionForm";
import { PageHeader } from "@/app/admin/components";

export const dynamic = "force-dynamic";

interface QuizOption {
  _id: string;
  title: string;
}

export default async function CreateQuestionPage() {
  const quizzes = await getAllQuizzes();

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Add question"
        back={{ label: "Questions", href: "/admin/questions" }}
      />
      <QuestionForm quizzes={quizzes} />
    </div>
  );
}

export function generateMetadata() {
  return {
    title: "Add question | Quiz App",
  };
}
