export default function Loading() {
  return (
    <>
      <div className="animate-pulse" aria-hidden="true">
        <div className="mb-6 h-11 w-56 max-w-full rounded-lg bg-muted" />
        <div className="h-80 rounded-xl border border-border bg-card" />
      </div>
      <span className="sr-only">Loading...</span>
    </>
  );
}
