import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { fetchQuizzes } from "@/libs/data";

const SHOWN = 4;

interface QuizData {
  _id: string;
  title: string;
}

/** Same layout as the loaded list, so the page keeps its shape. */
export function HomeQuizzesSkeleton() {
  return (
    <div>
      <h2 className="text-xl font-semibold">Newest quizzes</h2>
      <div className="mt-4 divide-y divide-border border-y border-border" aria-hidden="true">
        {Array.from({ length: SHOWN }, (_, i) => (
          <div key={i}>
            <div className="flex h-16 animate-pulse items-center">
              <div className="h-6 w-1/2 rounded-md bg-muted" />
            </div>
          </div>
        ))}
      </div>
      <Link href="/quiz" className="btn btn-primary focus-ring mt-6">
        Browse all quizzes
      </Link>
      <span className="sr-only">Loading quizzes...</span>
    </div>
  );
}

export default async function HomeQuizzes() {
  let quizzes: QuizData[];
  try {
    quizzes = (await fetchQuizzes()) as QuizData[];
  } catch {
    return <p className="text-lg" role="alert">Quizzes could not be loaded. Refresh the page to try again.</p>;
  }

  // Object ids start with their creation time, so this puts the newest quiz first.
  const newest = [...quizzes].sort((a, b) => b._id.localeCompare(a._id)).slice(0, SHOWN);

  if (quizzes.length === 0) {
    return <p className="text-lg text-muted-foreground">No quizzes yet. Add one from Admin.</p>;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold">Newest quizzes</h2>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {newest.map((quiz) => (
          <li key={quiz._id}>
            <Link
              href={`/quiz/${quiz._id}`}
              className="focus-ring flex min-h-16 items-center justify-between gap-4 rounded-sm py-3 text-2xl font-medium leading-tight underline-offset-4 hover:underline"
            >
              <span className="min-w-0 break-words">{quiz.title}</span>
              <ChevronRight className="h-6 w-6 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/quiz" className="btn btn-primary focus-ring mt-6">
        Browse all quizzes
      </Link>
    </div>
  );
}
