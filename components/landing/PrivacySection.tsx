"use client";

const PRIVACY_PROMISES = [
  {
    title: "Nothing leaves your room",
    description:
      "Presence checks happen entirely on your own device. No photos, clips, or camera frames are ever saved or sent anywhere.",
  },
  {
    title: "Camera off when you pause",
    description:
      "The instant you pause your timer, end a session, or switch camera mode off, your webcam shuts down completely.",
  },
  {
    title: "No account required to begin",
    description:
      "Open the timer and start working offline immediately. Sign in only if you want your history synced across devices.",
  },
  {
    title: "Shared status, never video",
    description:
      "Friends in your circle only see whether you are studying or taking a break. Never your desk, room, or screen.",
  },
];

export function PrivacySection() {
  return (
    <section
      id="privacy"
      className="w-full px-4 py-16 sm:px-6 sm:py-24 md:px-12 lg:px-16 lg:py-28 xl:px-20"
    >
      <div className="grid items-start gap-12 lg:grid-cols-12">
        <div data-reveal-block className="space-y-5 lg:col-span-5">
          <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl leading-[1.02] tracking-tight text-[var(--text-primary)] sm:text-6xl">
            Built so nothing leaves your desk.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
            You should never have to trade your privacy for an honest focus log.
          </p>
        </div>

        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7">
          {PRIVACY_PROMISES.map((item) => (
            <div key={item.title} data-reveal-block className="space-y-3">
              <span
                aria-hidden="true"
                className="block h-1 w-6 rounded-full bg-[var(--accent-primary)]"
              />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
