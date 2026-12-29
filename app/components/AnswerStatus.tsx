export type AnswerStatusType = "Correct" | "Wrong" | "";

interface AnswerStatusProps {
  status: AnswerStatusType;
}

export default function AnswerStatus({ status }: Readonly<AnswerStatusProps>) {
  return (
    <p className="min-h-[1.25em] text-4xl font-bold leading-tight" role="status" aria-live="polite">
      {status}
    </p>
  );
}
