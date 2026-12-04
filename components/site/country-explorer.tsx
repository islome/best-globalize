"use client";

import * as React from "react";
import { Search } from "lucide-react";

import type { Country } from "@/lib/countries";
import { CountryCard } from "@/components/site/country-card";

export function CountryExplorer({ countries }: { countries: Country[] }) {
  const [query, setQuery] = React.useState("");

  const q = query.trim().toLowerCase();
  const list = countries.filter(
    (c) =>
      q === "" ||
      [c.name, c.name_en, c.short_description, ...c.popular_jobs]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
  );

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-display text-lg font-semibold text-ink-900">{list.length}</span>{" "}
          ta yo‘nalish{q !== "" && ` (jami ${countries.length})`}
        </p>
        <label className="relative block md:w-72">
          <span className="sr-only">Davlat yoki kasb bo‘yicha qidirish</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Davlat yoki kasb…"
            className="h-11 w-full rounded-full border border-ink-900/10 bg-white pr-4 pl-11 text-sm transition outline-none focus:border-orange-400 focus:ring-[3px] focus:ring-ring/25"
          />
        </label>
      </div>

      <div key={query} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, i) => (
          <div
            key={c.id}
            style={{ animationDelay: `${i * 60}ms` }}
            className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500"
          >
            <CountryCard country={c} />
          </div>
        ))}
        {list.length === 0 && (
          <p className="col-span-full rounded-3xl border border-dashed py-16 text-center text-muted-foreground">
            {countries.length === 0
              ? "Hozircha davlatlar qo‘shilmagan. Batafsil ma’lumot uchun biz bilan bog‘laning."
              : "Hech narsa topilmadi. Boshqa so‘z bilan qidirib ko‘ring."}
          </p>
        )}
      </div>
    </div>
  );
}
