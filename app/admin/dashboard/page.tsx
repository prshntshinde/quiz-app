import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getAllQuizzes } from "@/lib/quizzes";
import { getAllQuestions } from "@/lib/questions";
import { PageHeader } from "@/app/admin/components";

export const dynamic = "force-dynamic";

const actions = [
  { label: "Add question", description: "Write a question and add it to a quiz", href: "/admin/questions/create" },
  { label: "Add quiz", description: "Start a new quiz", href: "/admin/quiz/create" },
  { label: "Manage quizzes", description: "Edit, preview or delete a quiz", href: "/admin/quiz" },
];

export default async function Dashboard() {
  const [quizzes, { total: questionCount }] = await Promise.all([
    getAllQuizzes(),
    getAllQuestions(1, 1),
  ]);

  const quizCount = quizzes.length;
  const stats = [
    { label: "Quizzes", value: quizCount },
    { label: "Questions", value: questionCount },
    { label: "Questions per quiz", value: quizCount > 0 ? Math.round(questionCount / quizCount) : 0 },
  ];

  return (
    <>
      <PageHeader title="Dashboard" />

      <dl className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-card py-6">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse justify-end px-4 sm:px-6">
            <dt className="mt-1 text-base leading-snug text-muted-foreground sm:text-lg">{stat.label}</dt>
            <dd className="text-5xl font-bold leading-none tabular-nums sm:text-6xl">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-8 text-2xl font-bold">Quick actions</h2>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {actions.map((action) => (
          <li key={action.href}>
            <Link
              href={action.href}
              className="focus-ring flex items-center justify-between gap-4 rounded-lg py-4 hover:text-success dark:hover:text-ring"
            >
              <span>
                <span className="block text-xl font-semibold leading-snug">{action.label}</span>
                <span className="block text-lg text-muted-foreground">{action.description}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function generateMetadata() {
  return {
    title: "Dashboard | Quiz App",
  };
}
