"use client";

export function ProductShowcaseSection() {
  return (
    <section
      id="overview"
      className="w-full px-6 py-20 md:px-12 lg:px-16 xl:px-20 sm:py-28"
    >
      <div className="space-y-8">
        {/* Scene 1: Wide feature split — Automatic Presence */}
        <div
          data-reveal-block
          className="grid items-center gap-10 rounded-3xl bg-[var(--bg-surface)] p-8 sm:p-14 lg:grid-cols-12"
        >
          <div className="space-y-5 lg:col-span-6">
            <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl leading-[1.04] tracking-tight text-[var(--text-primary)] sm:text-5xl">
              A timer that knows when you step away.
            </h2>
            <p className="max-w-lg text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Most study timers keep counting long after you leave your desk.
              Tolimorra watches quietly so your log reflects real hours spent
              working, while still giving you space to reach for water or look
              down at a notebook.
            </p>
          </div>

          <div
            aria-hidden="true"
            className="rounded-2xl bg-[var(--bg-canvas)] p-7 sm:p-9 lg:col-span-6"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-[var(--text-muted)]">
                Organic Chemistry
              </span>
              <span className="rounded-full bg-[var(--accent-primary)]/20 px-3.5 py-1 text-xs font-medium text-[var(--accent-hover)]">
                Present at desk
              </span>
            </div>

            <div className="my-8 font-mono text-5xl font-light tracking-tight tabular-nums text-[var(--text-primary)] sm:text-6xl">
              01:24:10
            </div>

            <div className="space-y-2.5">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                <div className="h-full w-3/5 bg-[var(--accent-primary)]" />
                <div className="h-full w-1/12 bg-[var(--bg-surface-elevated)]" />
                <div className="h-full flex-1 bg-[var(--accent-primary)]" />
              </div>
              <div className="flex justify-between text-xs text-[var(--text-muted)]">
                <span>Focus time recorded</span>
                <span className="font-mono text-[var(--text-primary)]">
                  4m break excluded
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scene 2: Asymmetric 2-column split — Shared Circles & Personal Rhythm */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div
            data-reveal-block
            className="flex flex-col justify-between gap-10 rounded-3xl bg-[var(--bg-surface)] p-8 sm:p-12 lg:col-span-7"
          >
            <div className="space-y-4">
              <h3 className="font-[family-name:var(--font-instrument-serif)] text-3xl tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Companionship without the group call.
              </h3>
              <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)]">
                Study alongside close friends in a quiet circle. See when someone
                is deep in work or taking a breather, and count the hours you
                actually shared together.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="rounded-2xl bg-[var(--bg-canvas)] p-6"
            >
              <div className="mb-5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="font-medium text-[var(--text-primary)]">
                  Late Night Library
                </span>
                <span className="font-mono text-[var(--accent-hover)]">
                  1h 40m together today
                </span>
              </div>

              <div className="space-y-3">
                {[
                  { initial: "A", name: "Ananya", state: "Studying", active: true },
                  { initial: "R", name: "Rohan", state: "Studying", active: true },
                  { initial: "S", name: "Siddharth", state: "On a break", active: false },
                ].map((person) => (
                  <div
                    key={person.name}
                    className="flex items-center justify-between rounded-xl bg-[var(--bg-surface)] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-xs font-semibold text-[var(--accent-hover)]">
                        {person.initial}
                      </span>
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {person.name}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        person.active
                          ? "text-[var(--accent-hover)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      {person.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            data-reveal-block
            className="flex flex-col justify-between gap-10 rounded-3xl bg-[var(--bg-surface)] p-8 sm:p-12 lg:col-span-5"
          >
            <div className="space-y-4">
              <h3 className="font-[family-name:var(--font-instrument-serif)] text-3xl tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Know your best hours.
              </h3>
              <p className="text-base leading-relaxed text-[var(--text-muted)]">
                Discover when you focus longest across the day, build steady
                streaks on your own schedule, and revisit your history anytime.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="rounded-2xl bg-[var(--bg-canvas)] p-6"
            >
              <div className="mb-5 flex items-baseline justify-between">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  This week
                </span>
                <span className="font-mono text-sm font-semibold text-[var(--accent-hover)]">
                  18h 25m
                </span>
              </div>

              <div className="flex h-28 items-end gap-2.5">
                {[
                  { day: "Mon", height: "h-12", highlight: false },
                  { day: "Tue", height: "h-20", highlight: false },
                  { day: "Wed", height: "h-24", highlight: true },
                  { day: "Thu", height: "h-16", highlight: false },
                  { day: "Fri", height: "h-28", highlight: true },
                  { day: "Sat", height: "h-14", highlight: false },
                  { day: "Sun", height: "h-20", highlight: false },
                ].map((bar) => (
                  <div
                    key={bar.day}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <div className="flex w-full flex-1 items-end">
                      <span
                        className={`w-full rounded-lg ${bar.height} ${
                          bar.highlight
                            ? "bg-[var(--accent-hover)]"
                            : "bg-[var(--accent-primary)]/55"
                        }`}
                      />
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
