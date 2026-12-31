// Shown while a dashboard page streams in. Placeholder shapes pulse; the pulse stops under reduced motion.
export default function Loading() {
  return (
    <div
      aria-busy="true"
      role="status"
      aria-label="Loading dashboard"
      className="flex flex-col gap-8 motion-safe:animate-pulse"
    >
      <span className="sr-only">Loading dashboard…</span>
      <div
        aria-hidden="true"
        className="h-9 w-64 max-w-full rounded-control bg-tint"
      />
      <div
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-card bg-tint" />
        ))}
      </div>
      <div aria-hidden="true" className="h-48 rounded-card bg-tint" />
    </div>
  );
}
