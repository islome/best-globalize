"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import type { Vacancy } from "@/lib/vacancies";
import { cn } from "@/lib/utils";
import { VacancyCard } from "@/components/site/vacancy-card";

type CountryRef = { id: string; name: string; flag: string };

export function VacancyExplorer({ vacancies, countries }: { vacancies: Vacancy[]; countries: CountryRef[] }) {
  const [country, setCountry] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");

  // Pre-select from ?davlat=<id> (read on the client so the page itself stays static)
  React.useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("davlat");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    if (id && countries.some((c) => c.id === id)) setCountry(id);
  }, [countries]);

  const byId = new Map(countries.map((c) => [c.id, c]));
  const countFor = (id: string) => vacancies.filter((v) => v.country_id === id).length;
  // Countries with vacancies first, then the rest, so every destination has a tab
  const tabs = [...countries].sort((a, b) => Number(countFor(b.id) > 0) - Number(countFor(a.id) > 0));

  const q = query.trim().toLowerCase();
  const list = vacancies.filter(
    (v) =>
      (country === "all" || v.country_id === country) &&
      (q === "" ||
        [v.title, v.requirements, v.language, byId.get(v.country_id)?.name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q))
  );

  const select = (id: string) => {
    setCountry(id);
    const url = new URL(window.location.href);
    if (id === "all") url.searchParams.delete("davlat");
    else url.searchParams.set("davlat", id);
    window.history.replaceState(null, "", url);
  };

  const selected = country === "all" ? null : byId.get(country);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Davlat" className="flex flex-wrap gap-2">
          {[{ id: "all", name: "Barchasi", flag: "" }, ...tabs].map((t) => {
            const count = t.id === "all" ? vacancies.length : countFor(t.id);
            const active = country === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => select(t.id)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300",
                  active
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-ink-900/10 bg-white text-ink-700 hover:border-ink-900/30",
                  !active && count === 0 && "opacity-60"
                )}
              >
                {t.flag && <span className="text-base">{t.flag}</span>}
                {t.name}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px]",
                    active ? "bg-primary text-ink-900" : "bg-muted text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">Lavozim bo‘yicha qidirish</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Lavozim yoki talab…"
            className="h-11 w-full rounded-full border border-ink-900/10 bg-white pr-4 pl-11 text-sm transition outline-none focus:border-orange-400 focus:ring-[3px] focus:ring-ring/25"
          />
        </label>
      </div>

      <div key={`${country}-${query}`} className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {list.map((v, i) => (
          <div
            key={v.id}
            style={{ animationDelay: `${i * 60}ms` }}
            className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500"
          >
            <VacancyCard vacancy={v} country={byId.get(v.country_id)} />
          </div>
        ))}
        {list.length === 0 && (
          <div className="col-span-full rounded-3xl border border-dashed px-6 py-16 text-center text-muted-foreground">
            {q !== "" ? (
              "Hech narsa topilmadi. Boshqa so‘z bilan qidirib ko‘ring."
            ) : (
              <>
                {selected ? `${selected.name} bo‘yicha` : "Hozircha"} ochiq vakansiya yo‘q.{" "}
                <Link href="/register" className="font-semibold text-orange-600 hover:underline">
                  Ma’lumot qoldiring
                </Link>{" "}
                — yangi vakansiya chiqishi bilan xabar beramiz.
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
