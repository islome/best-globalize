import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Clock3,
  FileText,
  GraduationCap,
  Languages,
  UserRound,
  UtensilsCrossed,
} from "lucide-react";

import type { Vacancy } from "@/lib/vacancies";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type CountryRef = { id: string; name: string; flag: string };

export function VacancyCard({ vacancy: v, country }: { vacancy: Vacancy; country?: CountryRef }) {
  const who = [v.gender, v.age && `${v.age} yosh`].filter(Boolean).join(", ");
  const details = [
    { Icon: UserRound, label: "Kimlar uchun", value: who || null },
    { Icon: Clock3, label: "Ish vaqti", value: v.schedule },
    { Icon: BedDouble, label: "Yashash joyi", value: v.housing },
    { Icon: UtensilsCrossed, label: "Ovqat", value: v.food },
    { Icon: Languages, label: "Til", value: v.language },
    { Icon: GraduationCap, label: "Talab", value: v.requirements },
  ].filter((d) => d.value);

  return (
    <article className="flex h-full flex-col rounded-3xl border border-ink-900/8 bg-white p-6 transition hover:border-orange-300 hover:shadow-[0_30px_60px_-40px_rgb(11_32_39/0.4)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {country && (
            <Link
              href={`/countries/${country.id}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-orange-600"
            >
              <span className="text-lg">{country.flag}</span>
              {country.name}
            </Link>
          )}
          <h3 className="mt-1 font-display text-xl font-semibold text-ink-900">{v.title}</h3>
        </div>
        {v.overtime && <Badge variant="soft">Overtime bor</Badge>}
      </div>

      {v.salary && (
        <p className="mt-4 font-display text-2xl font-semibold text-orange-600">
          {v.salary}
          <span className="ml-1.5 text-sm font-normal text-muted-foreground">/ oy</span>
        </p>
      )}

      <dl className="mt-5 grid gap-3 border-t border-dashed border-ink-900/10 pt-5 sm:grid-cols-2">
        {details.map(({ Icon, label, value }) => (
          <div key={label} className="flex items-start gap-2.5">
            <Icon className="mt-0.5 size-4 shrink-0 text-orange-600" />
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-sm font-medium text-ink-900">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {v.notes && (
        <details className="group mt-5 rounded-2xl bg-muted px-4 py-3 text-sm">
          <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-ink-900">
            <FileText className="size-4 text-orange-600" />
            Kerakli hujjatlar
            <span className="ml-auto text-muted-foreground transition group-open:rotate-90">›</span>
          </summary>
          <p className="mt-2 leading-relaxed text-ink-700">{v.notes}</p>
        </details>
      )}

      <div className="mt-auto pt-6">
        <Button asChild className="w-full" variant="ink">
          <Link href={`/register?vakansiya=${encodeURIComponent(v.id)}`}>
            Ariza qoldirish
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </article>
  );
}
