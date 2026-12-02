"use client";

import * as React from "react";
import { Search } from "lucide-react";

import { countries, regions, type Region } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CountryCard } from "@/components/site/country-card";

export function CountryExplorer() {
  const [region, setRegion] = React.useState<Region | "Barchasi">("Barchasi");
  const [query, setQuery] = React.useState("");

  const list = countries.filter(
    (c) =>
      (region === "Barchasi" || c.region === region) &&
      (query.trim() === "" ||
        `${c.name} ${c.jobs.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()))
  );

  const tabs: (Region | "Barchasi")[] = ["Barchasi", ...regions];

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Mintaqa" className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const count = t === "Barchasi" ? countries.length : countries.filter((c) => c.region === t).length;
            return (
              <button
                key={t}
                role="tab"
                aria-selected={region === t}
                onClick={() => setRegion(t)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300",
                  region === t
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-ink-900/10 bg-white text-ink-700 hover:border-ink-900/30"
                )}
              >
                {t}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px]",
                    region === t ? "bg-primary text-ink-900" : "bg-muted text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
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

      <div key={`${region}-${query}`} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, i) => (
          <div
            key={c.slug}
            style={{ animationDelay: `${i * 60}ms` }}
            className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500"
          >
            <CountryCard country={c} />
          </div>
        ))}
        {list.length === 0 && (
          <p className="col-span-full rounded-3xl border border-dashed py-16 text-center text-muted-foreground">
            Hech narsa topilmadi. Boshqa so‘z bilan qidirib ko‘ring.
          </p>
        )}
      </div>
    </div>
  );
}
