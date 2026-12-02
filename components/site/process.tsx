import { steps } from "@/lib/site";
import { Reveal } from "@/components/site/reveal";

/** Compact 4-step process used on the home page */
export function ProcessCompact() {
  const four = [steps[0], steps[1], steps[2], steps[4]];
  return (
    <ol className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {/* connecting line */}
      <svg
        aria-hidden
        className="pointer-events-none absolute top-[52px] left-[12%] hidden h-2 w-[76%] lg:block"
        preserveAspectRatio="none"
        viewBox="0 0 100 2"
      >
        <line
          x1="0"
          y1="1"
          x2="100"
          y2="1"
          stroke="#FA9819"
          strokeWidth="2"
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
          className="animate-dash"
        />
      </svg>
      {four.map((s, i) => (
        <Reveal as="li" key={s.n} delay={i * 120} className="relative">
          <div className="group h-full rounded-3xl border border-ink-900/8 bg-white/80 p-6 backdrop-blur transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-28px_rgb(11_32_39/0.35)]">
            <div className="relative grid size-14 place-items-center rounded-full bg-ink-900 font-display text-lg font-bold text-white transition-colors duration-500 group-hover:bg-primary group-hover:text-ink-900">
              {i + 1}
              {i === 0 && (
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-orange-400/50" />
              )}
            </div>
            <h3 className="mt-6 font-display text-xl font-semibold text-ink-900">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            <span className="mt-5 inline-flex rounded-full bg-baby-100 px-3 py-1 text-xs font-semibold text-ink-700">
              ⏱ {s.duration}
            </span>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

/** Full 6-stage vertical timeline used on the guide page */
export function ProcessTimeline() {
  return (
    <ol className="relative space-y-4 before:absolute before:top-4 before:bottom-4 before:left-[27px] before:w-px before:bg-gradient-to-b before:from-orange-400 before:via-tint-300 before:to-baby-300 sm:before:left-[35px]">
      {steps.map((s, i) => (
        <Reveal as="li" key={s.n} delay={i * 80} className="relative flex gap-5 sm:gap-8">
          <div className="relative z-10 grid size-14 shrink-0 place-items-center rounded-2xl border-4 border-white bg-ink-900 font-display text-sm font-bold text-white shadow-lg sm:size-[72px] sm:text-lg">
            {s.n}
          </div>
          <div className="group flex-1 rounded-3xl border border-ink-900/8 bg-white p-6 transition-all duration-500 hover:border-orange-300 hover:shadow-[0_20px_50px_-28px_rgb(11_32_39/0.35)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-semibold text-ink-900 sm:text-2xl">{s.title}</h3>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700 ring-1 ring-orange-200">
                {s.duration}
              </span>
            </div>
            <p className="mt-3 leading-relaxed text-muted-foreground">{s.detail}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
