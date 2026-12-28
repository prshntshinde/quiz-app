export default function Loading() {
  return (
    <main id="main-content" className="mx-auto w-full px-4 pb-6 pt-16 sm:px-6 lg:px-8">
      <div className="mb-6 h-12 w-80 max-w-full animate-pulse rounded-lg bg-muted" />
      <div className="grid auto-rows-[clamp(6rem,15vh,11rem)] grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
        {Array.from({ length: 15 }, (_, i) => `skeleton-${i}`).map((id) => (
          <div key={id} className="animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    </main>
  );
}
