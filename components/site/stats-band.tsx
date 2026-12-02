import { stats } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/site/count-up";
import { Reveal } from "@/components/site/reveal";

export function StatsBand({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative grid grid-cols-2 overflow-hidden rounded-3xl bg-ink-900 text-white lg:grid-cols-4",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-50" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-orange-500/25 blur-[90px]" />
      {stats.map((s, i) => (
        <Reveal
          key={s.label}
          delay={i * 100}
          className={cn(
            "relative flex flex-col gap-2 p-7 sm:p-10",
            i % 2 === 1 && "border-l border-white/10",
            i >= 2 && "border-t border-white/10 lg:border-t-0",
            i === 2 && "lg:border-l"
          )}
        >
          <span className="font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            <CountUp value={s.value} suffix={s.suffix} />
          </span>
          <span className="text-sm text-white/60">{s.label}</span>
        </Reveal>
      ))}
    </div>
  );
}
