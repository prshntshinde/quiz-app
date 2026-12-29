import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Quiz {
  _id: string;
  title: string;
  description?: string;
}

interface QuizCardProps {
  quiz: Quiz;
}

export default function QuizCard({ quiz }: Readonly<QuizCardProps>) {
  return (
    <Link
      href={`/quiz/${quiz._id}`}
      className="group focus-ring flex items-center justify-between gap-4 rounded-xl p-4 sm:p-6"
    >
      <div className="min-w-0">
        <h2 className="break-words text-2xl font-semibold leading-tight underline-offset-4 group-hover:underline">{quiz.title}</h2>
        {quiz.description && (
          <p className="mt-1 line-clamp-2 max-w-[60ch] text-lg text-muted-foreground">{quiz.description}</p>
        )}
      </div>
      <ChevronRight className="h-6 w-6 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}
