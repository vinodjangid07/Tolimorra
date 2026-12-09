export function WorkspaceSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading focus workspace"
      className="flex w-full flex-col gap-8 px-6 py-8 md:px-10 lg:px-12 lg:py-10"
    >
      <div className="flex items-center justify-between">
        <div className="h-7 w-40 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
        <div className="h-8 w-28 animate-pulse rounded-full bg-[var(--bg-surface)]" />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="h-[440px] animate-pulse rounded-3xl bg-[var(--bg-surface)] lg:col-span-7" />
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
            <div className="h-28 animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
          </div>
          <div className="h-[304px] animate-pulse rounded-3xl bg-[var(--bg-surface)]" />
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
