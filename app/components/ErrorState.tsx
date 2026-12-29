import { TriangleAlert } from "lucide-react";

interface ErrorStateProps {
  message: string;
  description: string;
}

export default function ErrorState({ message, description }: Readonly<ErrorStateProps>) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center" role="alert">
      <TriangleAlert className="mb-4 h-10 w-10 text-destructive dark:text-rose-300" aria-hidden="true" />
      <h2 className="text-2xl font-bold">{message}</h2>
      <p className="mt-2 text-lg text-muted-foreground">{description}</p>
    </div>
  );
}
