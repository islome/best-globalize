"use client";

import * as React from "react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import {
  ArrowRight,
  BedDouble,
  CalendarClock,
  Clock3,
  FileText,
  GraduationCap,
  Languages,
  Timer,
  UserRound,
  UtensilsCrossed,
  X,
} from "lucide-react";

import type { Vacancy } from "@/lib/vacancies";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type VacancyCountry = { id: string; name: string; flag: string };

/**
 * Full vacancy details in a large modal — the same columns as the source vacancy table
 * (Lavozim, Jinsi, Yosh, Yashash joyi, Ovqat, Ish vaqti, Til, Talab, Maosh, Over time, Izoh).
 * The button at the bottom leads to the vacancy application form (/register?vakansiya=…).
 */
export function VacancyDialog({
  vacancy: v,
  country,
  children,
}: {
  vacancy: Vacancy;
  country?: VacancyCountry;
  /** The element that opens the modal. */
  children: React.ReactNode;
}) {
  const rows = [
    { Icon: UserRound, label: "Jinsi", value: v.gender },
    { Icon: CalendarClock, label: "Yosh", value: v.age && `${v.age} yosh` },
    { Icon: BedDouble, label: "Yashash uchun joy", value: v.housing },
    { Icon: UtensilsCrossed, label: "Ovqat", value: v.food },
    { Icon: Clock3, label: "Ish vaqti", value: v.schedule },
    { Icon: Languages, label: "Til", value: v.language },
    { Icon: GraduationCap, label: "Talab / malaka", value: v.requirements },
    { Icon: Timer, label: "Over time", value: v.overtime ? "Bor" : "Yo‘q" },
  ].filter((r) => r.value);

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-950/55 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-3 bottom-3 top-auto z-50 flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl duration-300 focus:outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-8 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-8 sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[min(88dvh,820px)] sm:w-[min(calc(100vw-3rem),760px)] sm:-translate-x-1/2 sm:-translate-y-1/2">
          {/* Header */}
          <div className="relative bg-ink-900 px-5 pt-5 pb-6 text-white sm:px-8 sm:pt-8 sm:pb-7">
            {country && (
              <p className="flex items-center gap-2 text-sm font-semibold text-white/70">
                <span className="text-xl">{country.flag}</span>
                {country.name}
              </p>
            )}
            <Dialog.Title className="mt-2 pr-12 font-display text-2xl font-semibold sm:text-3xl">
              {v.title}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              {country ? `${country.name} — ` : ""}vakansiya tafsilotlari
            </Dialog.Description>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {v.salary && (
                <p className="font-display text-2xl font-semibold text-primary sm:text-3xl">
                  {v.salary}
                  <span className="ml-1.5 text-sm font-normal text-white/60">/ oy</span>
                </p>
              )}
              {v.overtime && <Badge variant="soft">Overtime bor</Badge>}
            </div>
            <Dialog.Close className="absolute top-5 right-5 grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 focus:outline-hidden focus-visible:ring-[3px] focus-visible:ring-white/40">
              <X className="size-4" />
              <span className="sr-only">Yopish</span>
            </Dialog.Close>
          </div>

          {/* Details */}
          <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
            <dl className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {rows.map(({ Icon, label, value }) => (
                <div
                  key={label}
                  className="flex flex-col gap-2 rounded-2xl border border-ink-900/8 bg-muted/50 p-3 sm:flex-row sm:items-start sm:gap-3 sm:p-4"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-600 sm:size-9">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-ink-900">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            {v.notes && (
              <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50/60 p-5">
                <p className="flex items-center gap-2 font-display font-semibold text-ink-900">
                  <FileText className="size-4 text-orange-600" />
                  Izoh · kerakli hujjatlar
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{v.notes}</p>
              </div>
            )}
          </div>

          {/* Apply */}
          <div className="flex flex-col-reverse gap-3 border-t border-ink-900/8 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-8">
            <Dialog.Close asChild>
              <Button variant="outline" className="hidden sm:inline-flex">
                Yopish
              </Button>
            </Dialog.Close>
            <Button asChild size="lg">
              <Link href={`/register?vakansiya=${encodeURIComponent(v.id)}`}>
                Vakansiyaga ariza topshirish
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
