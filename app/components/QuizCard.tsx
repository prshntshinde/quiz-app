import Link from "next/link";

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
    <article
      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-6"
      aria-label={`Quiz: ${quiz.title}`}
    >
      <div className="min-w-0">
        <h2 className="break-words text-2xl font-semibold leading-tight">{quiz.title}</h2>
        {quiz.description && (
          <p className="mt-1 line-clamp-2 max-w-[60ch] text-lg text-muted-foreground">{quiz.description}</p>
        )}
      </div>
      <Link href={`/quiz/${quiz._id}`} className="btn btn-primary focus-ring shrink-0 self-start sm:self-auto">
        Start quiz<span className="sr-only">: {quiz.title}</span>
      </Link>
    </article>
  );
}
