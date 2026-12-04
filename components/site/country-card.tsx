import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Clock3, Wallet } from "lucide-react";

import type { Country } from "@/lib/countries";
import { Badge } from "@/components/ui/badge";

export function CountryCard({ country }: { country: Country }) {
  return (
    <Link
      href={`/countries/${country.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-900/8 bg-white p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-transparent hover:bg-ink-900 hover:shadow-[0_30px_70px_-30px_rgb(11_32_39/0.6)]"
    >
      {/* Giant code watermark */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-3 -bottom-8 font-display text-[120px] leading-none font-bold text-ink-900/[0.04] transition-colors duration-500 group-hover:text-white/[0.06]"
      >
        {country.code}
      </span>

      <div className="flex items-start justify-between">
        <span className="grid size-16 place-items-center rounded-2xl bg-baby-100 text-4xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-[-6deg] group-hover:bg-white/10">
          {country.flag}
        </span>
        <span className="grid size-10 place-items-center rounded-full border border-ink-900/10 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-primary">
          <ArrowUpRight className="size-4 text-ink-900" />
        </span>
      </div>

      <div className="mt-6 flex items-center gap-2">
        <h3 className="font-display text-2xl font-semibold text-ink-900 transition-colors duration-500 group-hover:text-white">
          {country.name}
        </h3>
        {country.visa_success && (
          <Badge
            variant="outline"
            className="transition-colors duration-500 group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white/80"
          >
            {country.visa_success} viza
          </Badge>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground transition-colors duration-500 group-hover:text-white/60">
        {country.short_description ?? "Mavjud vakansiyalar va shartlar haqida mutaxassisdan so‘rang."}
      </p>

      <dl className="relative mt-6 grid grid-cols-2 gap-3 border-t border-dashed border-ink-900/10 pt-5 transition-colors duration-500 group-hover:border-white/15">
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors duration-500 group-hover:text-white/50">
            <Wallet className="size-3.5" /> Maosh
          </dt>
          <dd className="mt-1 font-display text-lg font-semibold text-ink-900 transition-colors duration-500 group-hover:text-orange-300">
            {country.salary ?? "So‘rov bo‘yicha"}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors duration-500 group-hover:text-white/50">
            <Clock3 className="size-3.5" /> Viza muddati
          </dt>
          <dd className="mt-1 font-display text-lg font-semibold text-ink-900 transition-colors duration-500 group-hover:text-white">
            {country.visa_duration ?? "Aniqlanadi"}
          </dd>
        </div>
      </dl>

      {country.popular_jobs.length > 0 && (
      <div className="relative mt-5 flex flex-wrap gap-1.5">
        <BriefcaseBusiness className="mr-0.5 size-4 text-orange-600" />
        {country.popular_jobs.slice(0, 4).map((j) => (
          <span
            key={j}
            className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-ink-700 transition-colors duration-500 group-hover:bg-white/10 group-hover:text-white/80"
          >
            {j}
          </span>
        ))}
        {country.popular_jobs.length > 4 && (
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors duration-500 group-hover:bg-white/10 group-hover:text-white/60">
            +{country.popular_jobs.length - 4}
          </span>
        )}
      </div>
      )}
    </Link>
  );
}
