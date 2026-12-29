interface EmptyStateProps {
  message: string;
  description: string;
}

export default function EmptyState({ message, description }: Readonly<EmptyStateProps>) {
  return (
    <div className="px-4 py-12 text-center" role="status" aria-live="polite">
      <h2 className="text-2xl font-bold">{message}</h2>
      <p className="mt-2 text-lg text-muted-foreground">{description}</p>
    </div>
  );
}
