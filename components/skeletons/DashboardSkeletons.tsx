export function WorkspaceSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading focus workspace"
      className="flex w-full flex-col gap-6 px-4 py-6 sm:px-6 md:px-10 lg:h-full lg:min-h-[640px] lg:px-12 lg:py-8"
    >
      <div className="flex shrink-0 items-center justify-between">
        <div className="h-7 w-40 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
        <div className="h-8 w-28 animate-pulse rounded-full bg-[var(--bg-surface)]" />
      </div>

      <div className="grid items-stretch gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)]">
        <div className="min-h-[440px] animate-pulse rounded-3xl bg-[var(--bg-surface)] lg:col-span-7 lg:h-full" />
        <div className="flex min-h-0 flex-col gap-5 lg:col-span-5 lg:h-full">
          <div className="h-32 shrink-0 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
          <div className="min-h-[300px] flex-1 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
        </div>
      </div>
    </div>
  );
}

export function AnalyticsChartsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading analytics charts"
      className="grid gap-6 lg:grid-cols-12"
    >
      <div className="h-[340px] animate-pulse rounded-3xl bg-[var(--bg-surface)] lg:col-span-7" />
      <div className="h-[340px] animate-pulse rounded-3xl bg-[var(--bg-surface)] lg:col-span-5" />
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading analytics"
      className="flex w-full flex-col gap-8 px-6 py-8 md:px-10 lg:px-12 lg:py-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-36 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
          <div className="h-4 w-64 animate-pulse rounded-lg bg-[var(--bg-surface)]" />
        </div>
        <div className="h-10 w-56 animate-pulse rounded-2xl bg-[var(--bg-surface)]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
        <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
        <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
        <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
      </div>

      <AnalyticsChartsSkeleton />
    </div>
  );
}

export function CirclesSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading study circles"
      className="flex w-full flex-col gap-8 px-6 py-8 md:px-10 lg:px-12 lg:py-10"
    >
      <div className="space-y-2">
        <div className="h-7 w-40 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
        <div className="h-4 w-72 animate-pulse rounded-lg bg-[var(--bg-surface)]" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-36 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
        <div className="h-36 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="h-56 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
        <div className="h-56 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
      </div>
    </div>
  );
}
