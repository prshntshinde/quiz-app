import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getAllQuizzesPaginated } from "@/lib/quizzes";
import { PageHeader, Pagination } from "@/app/admin/components";
import QuizTable from "./QuizTable";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function Quiz({ searchParams }: Readonly<PageProps>) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const { quizzes, total, totalPages } = await getAllQuizzesPaginated(page, 10);

  // For example, after deleting the only row on the last page.
  if (totalPages > 0 && page > totalPages) redirect(`/admin/quiz?page=${totalPages}`);

  return (
    <div>
      <PageHeader
        title="Quizzes"
        subtitle={`${total} quiz${total === 1 ? "" : "zes"}`}
        actions={
          <Link href="/admin/quiz/create" className="btn btn-primary focus-ring">
            <Plus className="h-5 w-5" aria-hidden="true" />
            Add quiz
          </Link>
        }
      />

      <QuizTable quizzes={quizzes} />

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        baseUrl="/admin/quiz"
      />
    </div>
  );
}

export function generateMetadata() {
  return {
    title: "Quiz | Quiz App",
  };
}
