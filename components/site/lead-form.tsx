"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Loader2, X } from "lucide-react";

import { submitLead } from "@/app/register/actions";
import { goals, type LeadState, type LeadVacancy } from "@/lib/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SuccessAnimation } from "@/components/site/success-animation";
import { CopyButton } from "@/components/site/copy-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const initial: LeadState = { status: "idle" };

export function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 9);
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return parts.join(" ");
}

/** `vacancy`: applying for a specific vacancy — shows it and skips the "Maqsadingiz" question. */
export function LeadForm({ vacancy }: { vacancy?: LeadVacancy } = {}) {
  const [state, action, pending] = React.useActionState(submitLead, initial);
  const [phone, setPhone] = React.useState("");

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-center pt-2 pb-10 text-center animate-in fade-in duration-500">
        <SuccessAnimation className="size-40 sm:size-44" />
        <h3 className="mt-2 font-display text-2xl font-semibold text-ink-900">Ariza yuborildi!</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">{state.message}</p>
        {state.code && (
          <div className="mt-6 w-full max-w-xs rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4">
            <p className="text-xs font-semibold tracking-wide text-orange-700 uppercase">Ariza kodingiz</p>
            <div className="mt-1 flex items-center justify-center gap-2">
              {/* pl-[0.25em] balances the trailing letter-spacing so the code stays visually centred */}
              <p className="pl-[0.25em] font-mono text-3xl font-bold tracking-[0.25em] text-ink-900">{state.code}</p>
              <CopyButton value={state.code} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Kodni saqlab qo‘ying — telefon raqamingiz bilan ariza holatini kuzatasiz.
            </p>
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {state.code && (
            <Button asChild>
              <Link href="/status">Ariza holatini ko‘rish</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/countries">Davlatlarni ko‘rish</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate key={JSON.stringify(state.values ?? {})}>
      {vacancy && (
        <div className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl">{vacancy.flag}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-wide text-orange-700 uppercase">
              Vakansiyaga ariza · {vacancy.country}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 font-display text-lg font-semibold text-ink-900">
              <BriefcaseBusiness className="size-4 shrink-0 text-orange-600" />
              {vacancy.title}
            </p>
            {vacancy.salary && <p className="text-sm text-muted-foreground">{vacancy.salary} / oy</p>}
          </div>
          <Link
            href="/register"
            aria-label="Vakansiyasiz oddiy ariza"
            title="Vakansiyasiz oddiy ariza"
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-white hover:text-ink-900"
          >
            <X className="size-4" />
          </Link>
          <input type="hidden" name="vacancy" value={vacancy.id} />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Ism va familiya</Label>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          placeholder="Masalan: Akmal Karimov"
          defaultValue={state.values?.name}
          aria-invalid={!!state.errors?.name}
          required
        />
        {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Telefon raqam</Label>
        <div className="flex">
          <span className="flex items-center rounded-l-xl border border-r-0 border-input bg-muted px-4 text-sm font-semibold text-ink-700">
            +998
          </span>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(formatPhone(e.target.value))}
            className="rounded-l-none"
            aria-invalid={!!state.errors?.phone}
            required
          />
        </div>
        {state.errors?.phone && <p className="text-sm text-destructive">{state.errors.phone}</p>}
      </div>

      {!vacancy && (
        <div className="space-y-2">
          <Label htmlFor="goal">Maqsadingiz</Label>
          <Select name="goal" required defaultValue={state.values?.goal || undefined}>
            <SelectTrigger id="goal" aria-invalid={!!state.errors?.goal}>
              <SelectValue placeholder="Tanlang…" />
            </SelectTrigger>
            <SelectContent>
              {goals.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {state.errors?.goal && <p className="text-sm text-destructive">{state.errors.goal}</p>}
        </div>
      )}

      {state.status === "error" && state.message && !state.errors && (
        <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{state.message}</p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" /> Yuborilmoqda…
          </>
        ) : (
          <>
            Yuborish
            <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />
          </>
        )}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Ma’lumotlaringiz faqat siz bilan bog‘lanish uchun ishlatiladi.
      </p>
    </form>
  );
}

export function LeadFormSkeleton() {
  return (
    <div className="space-y-5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="h-12 animate-pulse rounded-xl bg-muted" />
        </div>
      ))}
      <div className="h-13 animate-pulse rounded-full bg-orange-100" />
    </div>
  );
}
