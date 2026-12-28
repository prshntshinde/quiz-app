import { fetchQuizzes } from "@/libs/data";
import QuizListing from "@/app/components/QuizListing";
import ErrorState from "@/app/components/ErrorState";
import RulesModal from "@/app/components/RulesModal";

// Quizzes change without a deploy, so never freeze this page at build time.
export const dynamic = "force-dynamic";

interface QuizData {
  _id: string;
  title: string;
  description?: string;
}

export default async function Quiz() {
  let error: string | null = null;
  let quizzes: QuizData[] = [];

  try {
    quizzes = (await fetchQuizzes()) as QuizData[];
  } catch (err) {
    error = err instanceof Error ? err.message : "An unknown error occurred";
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Choose a quiz</h1>
        <RulesModal />
      </div>
      {error ? <ErrorState message={error} /> : <QuizListing initialQuizzes={quizzes} />}
    </main>
  );
}

export function generateMetadata() {
  return {
    title: "Choose a quiz | Quiz App",
    description: "Pick a quiz to run with your teams.",
  };
}
