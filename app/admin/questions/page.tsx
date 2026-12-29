import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getAllQuestions } from "@/lib/questions";
import { getAllQuizzes } from "@/lib/quizzes";
import { PageHeader } from "@/app/admin/components";
import Pagination from "@/app/components/Pagination";
import QuestionTable from "./QuestionTable";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function Questions({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || "1", 10) || 1);
  const { questions, totalPages } = await getAllQuestions(page, 10);

  // For example, after deleting the only row on the last page.
  if (totalPages > 0 && page > totalPages) redirect(`/admin/questions?page=${totalPages}`);

  const quizzes = await getAllQuizzes();

  const quizMap = Object.fromEntries(quizzes.map((q) => [q._id, q.title]));

  return (
    <div>
      <PageHeader
        title="Questions"
        actions={
          <Link href="/admin/questions/create" className="btn btn-primary focus-ring">
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add question
          </Link>
        }
      />

      <QuestionTable questions={questions} quizMap={quizMap} />

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        baseUrl="/admin/questions"
      />
    </div>
  );
}

export function generateMetadata() {
  return {
    title: "Questions | Quiz App",
  };
}
