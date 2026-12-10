"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Check, CircleX, Loader2, Search } from "lucide-react";

import { checkStatus } from "@/app/status/actions";
import { STATUS_STEPS, stepIndex, type LeadStatusResult, type StatusState } from "@/lib/lead-status";
import { formatPhone } from "@/components/site/lead-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const initial: StatusState = { status: "idle" };

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
function formatDate(iso: string) {
  const d = new Date(iso);
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", day: "numeric", month: "numeric", year: "numeric" })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return `${Number(p.day)}-${MONTHS[Number(p.month) - 1]} ${p.year}`;
}

export function StatusForm() {
  const [state, action, pending] = React.useActionState(checkStatus, initial);
  const [phone, setPhone] = React.useState("");

  return (
    <div className="space-y-8">
      <form action={action} className="space-y-5" noValidate>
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
          <Label htmlFor="code">Ariza kodi</Label>
          <Input
            id="code"
            name="code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={6}
            placeholder="K7M2QX"
            defaultValue={state.values?.code}
            className="font-mono tracking-[0.2em] uppercase"
            aria-invalid={!!state.errors?.code}
            required
          />
          {state.errors?.code ? (
            <p className="text-sm text-destructive">{state.errors.code}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Kod ariza yuborilganda ko‘rsatiladi. Kodingiz bo‘lmasa, bizga qo‘ng‘iroq qiling.
            </p>
          )}
        </div>

        {state.status === "error" && state.message && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {state.message}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" /> Qidirilmoqda…
            </>
          ) : (
            <>
              <Search /> Holatni ko‘rish
            </>
          )}
        </Button>
      </form>

      {state.status === "found" && state.result && <StatusResult result={state.result} />}
    </div>
  );
}

function StatusResult({ result }: { result: LeadStatusResult }) {
  const current = stepIndex(result.status);
  const cancelled = result.status === "bekor qilingan";

  return (
    // Concentric with the parent Card (rounded-2xl, p-2 / sm:p-4, 1px border): the block breaks out of
    // CardContent's px-6, so its radius = card radius − (card padding + border).
    <div
      role="status"
      className="-mx-6 rounded-[calc(var(--radius-2xl)-0.5rem-1px)] bg-muted/60 p-6 animate-in fade-in duration-500 sm:rounded-[calc(var(--radius-2xl)-1rem-1px)] sm:p-7"
    >
      <p className="text-sm text-muted-foreground">Salom, {result.firstName}!</p>
      <p className="mt-1 font-display text-xl font-semibold text-ink-900">
        Arizangiz {formatDate(result.createdAt)} da qabul qilingan
      </p>
      {result.vacancyTitle && (
        <p className="mt-3 flex items-start gap-2 text-sm text-ink-700">
          <BriefcaseBusiness className="mt-0.5 size-4 shrink-0 text-orange-600" />
          <span>
            {result.vacancyTitle}
            {result.vacancyCountry && <span className="text-muted-foreground"> · {result.vacancyCountry}</span>}
          </span>
        </p>
      )}

      {cancelled ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
          <CircleX className="mt-0.5 size-5 shrink-0" />
          <p>Ariza bekor qilingan. Savollaringiz bo‘lsa, bizga qo‘ng‘iroq qiling yoki yangi ariza qoldiring.</p>
        </div>
      ) : current === -1 ? (
        <p className="mt-6 rounded-2xl bg-muted p-4 text-sm text-ink-700">
          Joriy holat: <span className="font-semibold">{result.status}</span>
        </p>
      ) : (
        <ol className="mt-6 space-y-0">
          {STATUS_STEPS.map((step, i) => {
            const done = i < current || (i === current && step.key === "yakunlangan");
            const active = i === current && !done;
            return (
              <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
                {i < STATUS_STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className={cn("absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5", i < current ? "bg-orange-500" : "bg-ink-900/10")}
                  />
                )}
                <span
                  className={cn(
                    "relative grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                    done && "bg-orange-500 text-white",
                    active && "bg-orange-100 text-orange-700 ring-2 ring-orange-500",
                    !done && !active && "bg-white text-muted-foreground ring-1 ring-ink-900/10",
                  )}
                >
                  {done ? <Check className="size-4" /> : i + 1}
                </span>
                <div className={cn("pt-1", !done && !active && "opacity-50")}>
                  <p className="font-semibold text-ink-900">
                    {step.title}
                    {active && <span className="ml-2 text-xs font-medium text-orange-700">· hozirgi bosqich</span>}
                  </p>
                  <p className="text-sm text-muted-foreground">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <Button asChild variant="outline" className="mt-8">
        <Link href="/vacancies">
          Vakansiyalarni ko‘rish <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
