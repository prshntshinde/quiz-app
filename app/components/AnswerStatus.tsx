export type AnswerStatusType = "Correct" | "Wrong" | "";

interface AnswerStatusProps {
  status: AnswerStatusType;
}

export default function AnswerStatus({ status }: Readonly<AnswerStatusProps>) {
  if (!status) return null;

  return (
    <p className="text-4xl font-bold leading-tight" role="status" aria-live="polite">
      {status}
    </p>
  );
}
