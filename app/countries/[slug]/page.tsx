import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Globe2,
  Wallet,
} from "lucide-react";

import { countries, documents, site, steps } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/site/reveal";
import { Accent, Eyebrow } from "@/components/site/section";
import { CountryCard } from "@/components/site/country-card";
import { CtaBanner } from "@/components/site/cta-banner";
import { TelegramIcon } from "@/components/site/brand-icons";

export function generateStaticParams() {
  return countries.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/countries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = countries.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `${c.name}da ishlash`,
    description: `${c.name}da qonuniy ish: ${c.jobs.join(", ")}. ${c.summary}`,
  };
}

export default function CountryPage({ params }: PageProps<"/countries/[slug]">) {
  return (
    <Suspense fallback={<CountrySkeleton />}>
      <CountryContent params={params} />
    </Suspense>
  );
}

async function CountryContent({ params }: { params: PageProps<"/countries/[slug]">["params"] }) {
  const { slug } = await params;
  const country = countries.find((c) => c.slug === slug);
  if (!country) notFound();

  const others = countries.filter((c) => c.slug !== slug && c.region === country.region).slice(0, 3);
  const facts = [
    { Icon: Wallet, label: "Minimal maosh", value: country.salary ?? "So‘rov bo‘yicha" },
    { Icon: Clock3, label: "Viza muddati", value: country.visa ?? "Aniqlanadi" },
    { Icon: Globe2, label: "Mintaqa", value: country.region },
    { Icon: BriefcaseBusiness, label: "Yo‘nalishlar", value: `${country.jobs.length} ta soha` },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 pt-28 pb-20 text-white sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40 mask-fade-b" />
        <div className="pointer-events-none absolute -top-32 -right-20 size-[520px] rounded-full bg-orange-500/30 blur-[120px]" />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 bottom-0 font-display text-[38vw] leading-[0.75] font-bold text-white/[0.04] lg:text-[26vw]"
        >
          {country.code}
        </span>

        <div className="container-page relative">
          <Reveal effect="fade">
            <Link
              href="/countries"
              className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
            >
              <ArrowLeft className="size-4" /> Barcha davlatlar
            </Link>
          </Reveal>
          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-5 sm:gap-7">
                <Reveal effect="zoom" className="shrink-0">
                  <span className="grid size-20 place-items-center rounded-3xl bg-white/10 text-5xl ring-1 ring-white/15 backdrop-blur sm:size-24 sm:text-6xl">
                    {country.flag}
                  </span>
                </Reveal>
                <div className="min-w-0">
                  <Reveal delay={100}>
                    <Badge variant="dark">{country.region}</Badge>
                  </Reveal>
                  <Reveal delay={160}>
                    <h1 className="mt-3 text-5xl font-semibold tracking-tight sm:text-7xl lg:text-8xl">
                      {country.name}
                    </h1>
                  </Reveal>
                </div>
              </div>
              <Reveal delay={220}>
                <p className="mt-6 max-w-xl text-lg text-white/65">{country.summary}</p>
              </Reveal>
            </div>
            <Reveal delay={300} className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/register">
                  Ariza qoldirish
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline-light">
                <a href={site.socials.telegram} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon className="size-4" />
                  Savol berish
                </a>
              </Button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <section className="container-page -mt-10 relative z-10">
        <div className="grid gap-px overflow-hidden rounded-3xl border border-ink-900/8 bg-ink-900/8 shadow-[0_30px_60px_-30px_rgb(11_32_39/0.3)] sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ Icon, label, value }, i) => (
            <Reveal key={label} delay={i * 80} className="bg-white p-7">
              <Icon className="size-6 text-orange-600" />
              <p className="mt-4 text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-ink-900">{value}</p>
            </Reveal>
          ))}
        </div>
        {!country.verified && (
          <p className="mt-4 text-sm text-muted-foreground">
            * Ushbu davlat bo‘yicha maosh va muddatlar vakansiyaga qarab belgilanadi — aniq ma’lumot uchun
            mutaxassisimizga murojaat qiling.
          </p>
        )}
      </section>

      <section className="container-page grid gap-10 py-20 lg:grid-cols-[1.3fr_1fr] lg:py-28">
        <div>
          <Eyebrow>Ish turlari</Eyebrow>
          <h2 className="mt-4 text-4xl font-semibold text-ink-900 sm:text-5xl">
            Qaysi sohalarda <Accent>ish bor?</Accent>
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {country.jobs.map((j, i) => (
              <Reveal key={j} delay={i * 80}>
                <div className="flex items-center gap-4 rounded-2xl border border-ink-900/8 bg-white p-5 transition hover:border-orange-300">
                  <span className="grid size-11 place-items-center rounded-xl bg-baby-100">
                    <BriefcaseBusiness className="size-5 text-ink-900" />
                  </span>
                  <span className="font-display text-lg font-semibold text-ink-900">{j}</span>
                </div>
              </Reveal>
            ))}
          </div>

          <h3 className="mt-16 font-display text-2xl font-semibold text-ink-900">Jarayon bosqichlari</h3>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 60}>
                <div className="flex items-start gap-4 rounded-2xl bg-muted p-5">
                  <span className="font-display text-sm font-bold text-orange-600">{s.n}</span>
                  <div>
                    <p className="font-semibold text-ink-900">{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.duration}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal effect="right">
          <Card className="sticky top-28 border-ink-900/8 bg-baby-50">
            <CardHeader>
              <CardTitle className="text-2xl">Kerakli hujjatlar</CardTitle>
              <p className="text-sm text-muted-foreground">Ro‘yxat davlatga qarab farq qilishi mumkin.</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {documents.map((d) => (
                  <li key={d} className="flex gap-3 text-sm text-ink-700">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-orange-600" />
                    {d}
                  </li>
                ))}
              </ul>
              <Button asChild variant="ink" className="mt-8 w-full">
                <Link href="/guide">
                  To‘liq qo‘llanma
                  <ArrowRight />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </Reveal>
      </section>

      {others.length > 0 && (
        <section className="container-page">
          <h2 className="text-3xl font-semibold text-ink-900">
            {country.region}dagi <Accent>boshqa</Accent> davlatlar
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((c, i) => (
              <Reveal key={c.slug} delay={i * 100}>
                <CountryCard country={c} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <CtaBanner
        title={`${country.name}ga ishga chiqishni xohlaysizmi?`}
        text="Bepul konsultatsiyaga yoziling — mutaxassisimiz siz uchun mos vakansiyalarni tanlab beradi."
      />
    </>
  );
}

function CountrySkeleton() {
  return (
    <div aria-busy="true" aria-label="Yuklanmoqda">
      <section className="relative overflow-hidden bg-ink-900 pt-36 pb-20 sm:pt-44">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40 mask-fade-b" />
        <div className="container-page relative">
          <div className="h-4 w-32 rounded bg-white/10" />
          <div className="mt-10 size-24 animate-pulse rounded-3xl bg-white/10" />
          <div className="mt-8 h-6 w-20 rounded-full bg-white/10" />
          <div className="mt-4 h-20 w-2/3 max-w-xl animate-pulse rounded-2xl bg-white/10" />
          <div className="mt-6 h-5 w-full max-w-lg rounded bg-white/10" />
        </div>
      </section>
      <div className="container-page relative z-10 -mt-10">
        <div className="h-36 animate-pulse rounded-3xl border bg-white" />
      </div>
    </div>
  );
}
