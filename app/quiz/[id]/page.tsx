import { ChevronLeft } from "lucide-react";
import QuizBoard, { type BoardQuestion } from "@/app/components/QuizBoard";
import { fetchQuestions, fetchQuizzes } from "@/libs/data";
import EmptyState from "@/app/components/EmptyState";
import ErrorState from "@/app/components/ErrorState";
import Link from "next/link";

interface QuizData {
  _id: string;
  title: string;
}

interface AnswerPageProps {
  params: Promise<{ id: string }>;
}

export default async function AnswerPage({ params }: Readonly<AnswerPageProps>) {
  const { id } = await params;

  let questions: BoardQuestion[] = [];
  let quiz: QuizData | null = null;
  let failed = false;

  try {
    const fetchedQuestions = await fetchQuestions(id);
    questions = fetchedQuestions as BoardQuestion[];

    try {
      const fetchedQuizzes = await fetchQuizzes();
      quiz = (fetchedQuizzes as QuizData[]).find((q) => q._id === id) || null;
    } catch {
      quiz = null;
    }
  } catch {
    failed = true;
  }

  const heading = (
    <h1 className="min-w-0 break-words text-4xl font-bold leading-tight sm:text-5xl">{quiz?.title || "Quiz"}</h1>
  );

  return (
    <main id="main-content" className="mx-auto w-full px-4 pb-6 pt-4 sm:px-6 lg:px-8">
      <Link
        href="/quiz"
        className="focus-ring -ml-2 mb-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-lg font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        Quizzes
      </Link>
      {questions.length > 0 && !failed ? (
        <QuizBoard quizId={id} questions={questions}>
          {heading}
        </QuizBoard>
      ) : (
        <>
          {heading}
          {failed ? (
            <ErrorState message="This quiz could not be loaded" description="Check the link, or refresh the page to try again." />
          ) : (
            <EmptyState message="No questions yet" description="Add questions to this quiz from Admin and they will show up here." />
          )}
        </>
      )}
    </main>
  );
}

export function generateMetadata() {
  return {
    title: "Questions | Quiz App",
  };
}
