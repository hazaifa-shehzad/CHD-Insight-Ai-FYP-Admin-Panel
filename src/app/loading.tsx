export default function GlobalLoading() {
  return (
    <main className="min-h-screen p-6 lg:p-10" aria-label="Loading application">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="clinical-skeleton h-14 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="clinical-skeleton h-36" />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="clinical-skeleton h-[25rem]" />
          <div className="clinical-skeleton h-[25rem]" />
        </div>
      </div>
    </main>
  );
}
