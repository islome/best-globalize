"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

import { submitLead } from "@/app/register/actions";
import { goals, type LeadState } from "@/lib/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const initial: LeadState = { status: "idle" };

function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 9);
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return parts.join(" ");
}

export function LeadForm() {
  const [state, action, pending] = React.useActionState(submitLead, initial);
  const [phone, setPhone] = React.useState("");

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center py-10 text-center animate-in fade-in zoom-in-95 duration-500">
        <span className="relative grid size-20 place-items-center rounded-full bg-primary">
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-orange-400/60" />
          <CheckCircle2 className="relative size-9 text-ink-900" />
        </span>
        <h3 className="mt-6 font-display text-2xl font-semibold text-ink-900">Ariza yuborildi!</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">{state.message}</p>
        <Button asChild variant="outline" className="mt-8">
          <Link href="/countries">Davlatlarni ko‘rish</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate key={JSON.stringify(state.values ?? {})}>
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
