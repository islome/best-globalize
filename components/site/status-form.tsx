"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ClipboardPaste,
  CircleX,
  KeyRound,
  Loader2,
  Pencil,
  Phone,
  Search,
  SearchX,
  ShieldCheck,
} from "lucide-react";

import { checkStatus } from "@/app/status/actions";
import {
  STATUS_STEPS,
  nextStep,
  stepIndex,
  type LeadStatusResult,
  type StatusState,
} from "@/lib/lead-status";
import { site } from "@/lib/site";
import { formatPhone } from "@/components/site/lead-form";
import { TelegramIcon } from "@/components/site/brand-icons";
import { CopyButton } from "@/components/site/copy-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const initial: StatusState = { status: "idle" };

/** Pulls a 6-character code out of whatever was copied ("Ariza kodi: K7M2QX", " k7m2qx ", …). */
function extractCode(text: string): string {
  const upper = text.toUpperCase();
  const token = upper.match(/(?<![A-Z0-9])[A-Z0-9]{6}(?![A-Z0-9])/g)?.find((t) => /\d/.test(t));
  return token ?? upper.replace(/[^A-Z0-9]/g, "").slice(0, 6);
}

/** Phone + code remembered on this device only, so a returning visitor sees their status at once. */
const STORAGE_KEY = "bg-status-lookup";

function readSaved(): { phone: string; code: string } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return typeof v?.phone === "string" && typeof v?.code === "string" ? v : null;
  } catch {
    return null;
  }
}
function writeSaved(v: { phone: string; code: string } | null) {
  try {
    if (v) localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked — remembering is only a convenience */
  }
}

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
function formatDate(iso: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", day: "numeric", month: "numeric", year: "numeric" })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${Number(p.day)}-${MONTHS[Number(p.month) - 1]} ${p.year}`;
}

/** Two columns on desktop: the form (left) and a result panel (right) that is always there. */
export function StatusLookup() {
  const [state, action, pending] = React.useActionState(checkStatus, initial);
  // null = not typed yet → show what the last lookup used (e.g. the remembered phone + code).
  const [phoneInput, setPhone] = React.useState<string | null>(null);
  const [codeInput, setCode] = React.useState<string | null>(null);
  // "Edit" / "forget" are tied to the result they were clicked on, so a new result resets them.
  const [editedFor, setEditedFor] = React.useState<StatusState | null>(null);
  const [forgottenFor, setForgottenFor] = React.useState<StatusState | null>(null);
  const [pasteHint, setPasteHint] = React.useState(false);
  const codeRef = React.useRef<HTMLInputElement>(null);

  async function pasteCode() {
    try {
      const text = await navigator.clipboard.readText();
      const next = extractCode(text);
      if (next) {
        setCode(next);
        setPasteHint(false);
        return;
      }
    } catch {
      /* clipboard read blocked or denied — let the person paste by hand */
    }
    setPasteHint(true);
    codeRef.current?.focus();
  }

  const phone = phoneInput ?? formatPhone(state.values?.phone ?? "");
  const code = codeInput ?? state.values?.code ?? "";
  const found = state.status === "found" && !!state.result;
  const editing = editedFor === state;
  const remembered = found && forgottenFor !== state;
  const fieldErrors = state.errors;
  const notFound = state.status === "error" && !fieldErrors && !!state.message;

  // Returning visitor: look up the phone + code saved on this device right away.
  React.useEffect(() => {
    const saved = readSaved();
    if (!saved) return;
    const fd = new FormData();
    fd.set("phone", saved.phone);
    fd.set("code", saved.code);
    React.startTransition(() => action(fd));
  }, [action]);

  // Remember a successful lookup on this device (localStorage only).
  React.useEffect(() => {
    if (state.status === "found" && state.values) writeSaved({ phone: state.values.phone, code: state.values.code });
  }, [state]);

  function forget() {
    writeSaved(null);
    setForgottenFor(state);
    setEditedFor(state);
    setPhone("");
    setCode("");
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-12">
      {/* ── Left: form ───────────────────────────────────────────── */}
      <div className="w-full max-w-lg min-w-0 md:sticky md:top-28 md:max-w-none md:self-start">
        {/* Phones: after a result, the form folds into one line so the result is on screen at once. */}
        {found && !editing && (
          <div className="flex items-center gap-3 rounded-[28px] border border-ink-900/8 bg-white py-3 pr-3 pl-5 shadow-sm md:hidden">
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold text-ink-900">+998 {formatPhone(state.values?.phone ?? "")}</p>
              <p className="mt-0.5 font-mono text-xs tracking-widest text-muted-foreground">{state.values?.code}</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setEditedFor(state)}>
              <Pencil /> O‘zgartirish
            </Button>
          </div>
        )}

        <div
          className={cn(
            // Flat form: no card. md:pt-8 lines its heading up with the first line inside the result panel.
            "md:pt-8",
            found && !editing && "hidden md:block",
          )}
        >
          <h2 className="font-display text-xl font-semibold text-ink-900">Ma’lumotlarni kiriting</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ariza qoldirgan raqamingiz va kodingiz.</p>

          <form action={action} className="mt-6 space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr] md:grid-cols-1">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon raqam</Label>
                <div className="flex">
                  <span className="flex items-center rounded-l-xl border border-r-0 border-input bg-muted px-3 text-sm font-semibold text-ink-700">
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
                    aria-invalid={!!fieldErrors?.phone}
                    required
                  />
                </div>
                {fieldErrors?.phone && <p className="text-sm text-destructive">{fieldErrors.phone}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Ariza kodi</Label>
                <div className="relative">
                  <Input
                    ref={codeRef}
                    id="code"
                    name="code"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={6}
                    placeholder="K7M2QX"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                    onPaste={(e) => {
                      // Pasting "Ariza kodi: K7M2QX" would otherwise be cut to its first 6 characters.
                      e.preventDefault();
                      setCode(extractCode(e.clipboardData.getData("text")));
                      setPasteHint(false);
                    }}
                    className={cn("font-mono tracking-[0.2em]", !code && "pr-24")}
                    aria-invalid={!!fieldErrors?.code}
                    required
                  />
                  {!code && (
                    <button
                      type="button"
                      onClick={pasteCode}
                      className="absolute top-1/2 right-1.5 inline-flex h-9 -translate-y-1/2 items-center gap-1.5 rounded-[calc(var(--radius-xl)-6px)] px-3 text-[13px] font-semibold text-orange-700 transition hover:bg-orange-50 focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:outline-none"
                    >
                      <ClipboardPaste className="size-4" /> Qo‘yish
                    </button>
                  )}
                </div>
                {fieldErrors?.code ? (
                  <p className="text-sm text-destructive">{fieldErrors.code}</p>
                ) : (
                  pasteHint && (
                    <p className="text-xs text-muted-foreground">Brauzer ruxsat bermadi — maydonga ⌘V / Ctrl+V bilan qo‘ying.</p>
                  )
                )}
              </div>
            </div>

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

          <ul className="mt-6 space-y-3 border-t border-ink-900/8 pt-5 text-sm">
            {[
              { Icon: KeyRound, t: "Kod ariza yuborilgach ekranda chiqadi — 6 ta belgi." },
              { Icon: ShieldCheck, t: "Holat faqat raqam va kod mos kelganda ko‘rinadi." },
              { Icon: Phone, t: `Kodni unutdingizmi? ${site.phones[0].label}` },
            ].map(({ Icon, t }) => (
              <li key={t} className="flex items-start gap-3 text-ink-700">
                <Icon className="mt-0.5 size-4 shrink-0 text-orange-600" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Right: result panel (always visible) ────────────────── */}
      <div className="flex min-w-0 flex-col gap-3">
        <section
          aria-live="polite"
          className="@container flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-[28px] border border-ink-900/10 bg-white shadow-[0_1px_2px_rgb(11_32_39/0.04),0_20px_40px_-32px_rgb(11_32_39/0.22)]"
        >
          {pending ? (
            <ResultSkeleton />
          ) : found ? (
            <Result result={state.result!} code={state.values?.code ?? ""} />
          ) : notFound ? (
            <NotFound message={state.message!} />
          ) : (
            <EmptyState />
          )}
        </section>

        {found && remembered && !pending && (
          <p className="px-2 text-center text-xs text-muted-foreground md:text-left">
            Keyingi safar holatingiz shu qurilmada avtomatik ochiladi.{" "}
            <button type="button" onClick={forget} className="font-semibold text-ink-700 underline underline-offset-2 hover:text-ink-900">
              Unutish
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── States ───────────────────────────── */

function ProgressBar({ current, cancelled = false, ghost = false }: { current: number; cancelled?: boolean; ghost?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-1.5" aria-hidden>
      {STATUS_STEPS.map((s, i) => {
        const done = !ghost && !cancelled && (i < current || (i === current && s.key === "yakunlangan"));
        const active = !ghost && !cancelled && i === current && !done;
        return (
          <span
            key={s.key}
            className={cn(
              "h-2 rounded-full",
              cancelled ? "bg-destructive/25" : done ? "bg-orange-500" : active ? "bg-orange-300 animate-pulse" : "bg-ink-900/8",
            )}
          />
        );
      })}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col justify-center p-6 sm:p-10">
      <div className="mx-auto w-full max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-orange-50 text-orange-600">
          <Search className="size-6" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-ink-900">Holatingiz shu yerda chiqadi</h2>
        <p className="mt-2 text-muted-foreground">
          Telefon raqam va ariza kodini kiriting — arizangiz qaysi bosqichda ekanini darhol ko‘rasiz.
        </p>
      </div>
      <div className="mx-auto mt-10 w-full max-w-xl">
        <ProgressBar current={-1} ghost />
        <ol className="mt-4 grid grid-cols-3 gap-3 text-center text-xs text-muted-foreground sm:text-sm">
          {STATUS_STEPS.map((s, i) => (
            <li key={s.key}>
              <span className="font-semibold text-ink-700">{i + 1}.</span> {s.title}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div className="flex-1 space-y-6 p-6 sm:p-8" aria-label="Qidirilmoqda">
      <div className="space-y-3">
        <div className="h-4 w-24 animate-pulse rounded-full bg-muted" />
        <div className="h-7 w-3/4 animate-pulse rounded-full bg-muted" />
        <div className="h-6 w-1/2 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="h-2 animate-pulse rounded-full bg-muted" />
      <div className="grid gap-4 @md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted" />
            <div className="h-3 w-full animate-pulse rounded-full bg-muted" />
            <div className="h-3 w-4/5 animate-pulse rounded-full bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

function NotFound({ message }: { message: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 text-center sm:p-10">
      <span className="grid size-14 place-items-center rounded-full bg-destructive/10 text-destructive">
        <SearchX className="size-6" />
      </span>
      <h2 className="mt-5 font-display text-2xl font-semibold text-ink-900">Ariza topilmadi</h2>
      <p role="alert" className="mt-2 max-w-md text-muted-foreground">
        {message}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <a href={site.phones[0].href}>
            <Phone /> Qo‘ng‘iroq qilish
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={site.socials.telegramChat} target="_blank" rel="noopener noreferrer">
            <TelegramIcon className="size-4" /> Telegramda yozish
          </a>
        </Button>
      </div>
    </div>
  );
}

function Result({ result, code }: { result: LeadStatusResult; code: string }) {
  const current = stepIndex(result.status);
  const cancelled = result.status === "bekor qilingan";
  const next = nextStep(result.status);
  const statusLabel = cancelled
    ? "Bekor qilingan"
    : current === -1
      ? result.status
      : STATUS_STEPS[current].title;

  return (
    <div className="flex flex-1 flex-col animate-in fade-in duration-500">
      <div className="flex-1 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Salom, {result.firstName}!</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink-900">
              Arizangiz {formatDate(result.createdAt)} da yuborilgan
            </h2>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
              cancelled ? "bg-destructive/10 text-destructive" : "bg-orange-100 text-orange-800",
            )}
          >
            <span className={cn("size-1.5 rounded-full", cancelled ? "bg-destructive" : "bg-orange-500")} />
            {statusLabel}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {result.vacancyTitle && (
            <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-ink-700">
              <BriefcaseBusiness className="size-4 shrink-0 text-orange-600" />
              <span className="truncate">
                {result.vacancyTitle}
                {result.vacancyCountry && <span className="text-muted-foreground"> · {result.vacancyCountry}</span>}
              </span>
            </span>
          )}
          {/* Pill chip → the round copy button inside it stays concentric at any size. */}
          <span className="inline-flex items-center gap-2 rounded-full bg-muted py-1 pr-1 pl-3 text-ink-700">
            <KeyRound className="size-4 text-orange-600" />
            <span className="font-mono tracking-widest">{code}</span>
            <CopyButton value={code} className="size-6 hover:bg-white [&_svg]:size-3.5" />
          </span>
        </div>

        <div className="mt-8">
          <ProgressBar current={current} cancelled={cancelled} />
          {cancelled ? (
            <div className="mt-5 flex items-start gap-3 text-sm text-destructive">
              <CircleX className="mt-0.5 size-5 shrink-0" />
              <p>Ariza bekor qilingan. Savollaringiz bo‘lsa, bizga qo‘ng‘iroq qiling yoki yangi ariza qoldiring.</p>
            </div>
          ) : current === -1 ? (
            <p className="mt-5 text-sm text-ink-700">
              Joriy holat: <span className="font-semibold">{result.status}</span>
            </p>
          ) : (
            <ol className="mt-5 grid gap-5 @md:grid-cols-3 @md:gap-4">
              {STATUS_STEPS.map((step, i) => {
                const done = i < current || (i === current && step.key === "yakunlangan");
                const active = i === current && !done;
                return (
                  <li key={step.key} className={cn("flex gap-3 @md:flex-col @md:gap-2", !done && !active && "opacity-45")}>
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold",
                        done && "bg-orange-500 text-white",
                        active && "bg-orange-100 text-orange-700 ring-2 ring-orange-500",
                        !done && !active && "bg-white text-muted-foreground ring-1 ring-ink-900/15",
                      )}
                    >
                      {done ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-ink-900">{step.title}</p>
                      <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{step.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>

      {/* Next step: a flush footer band (no nested rounded box inside the card). */}
      <div className="border-t border-orange-200/70 bg-orange-50/70 p-6 sm:px-8">
        <p className="text-xs font-semibold tracking-wide text-orange-700 uppercase">Keyingi qadam</p>
        <p className="mt-1 font-display text-lg font-semibold text-ink-900">{next.title}</p>
        <p className="mt-1 max-w-2xl text-sm text-ink-700">{next.text}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href={next.cta.href}>
              {next.cta.label} <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="bg-white">
            <a href={site.socials.telegramChat} target="_blank" rel="noopener noreferrer">
              <TelegramIcon className="size-4" /> Telegramda yozish
            </a>
          </Button>
          <Button asChild size="sm" variant="ghost">
            <a href={site.phones[0].href}>
              <Phone /> {site.phones[0].label}
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
